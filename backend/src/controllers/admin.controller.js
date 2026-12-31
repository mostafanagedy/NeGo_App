const User = require("../models/User.model");
const Post = require("../models/Post.model");
const Comment = require("../models/Comment.model");
const Listing = require("../models/Listing.model");
const Group = require("../models/Group.model");
const Event = require("../models/Event.model");
const asyncHandler = require("../utils/asyncHandler");

const PAGE_SIZE = 20;

const pageParams = (req) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || PAGE_SIZE));
  return { page, limit, skip: (page - 1) * limit };
};

const listResponse = (res, items, total, page, limit) =>
  res.json({
    success: true,
    items,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    limit,
  });

const overview = asyncHandler(async (req, res) => {
  const [users, posts, comments, listings, groups, events] = await Promise.all([
    User.countDocuments(),
    Post.countDocuments(),
    Comment.countDocuments(),
    Listing.countDocuments(),
    Group.countDocuments(),
    Event.countDocuments(),
  ]);

  const newestUsers = await User.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .select("firstName lastName username email profilePicture createdAt role suspended")
    .lean();

  res.json({
    success: true,
    counts: { users, posts, comments, listings, groups, events },
    newestUsers,
  });
});

const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req);
  const search = String(req.query.search || "").trim();
  const filter = search
    ? {
        $or: [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { username: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      }
    : {};

  const [items, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("firstName lastName username email profilePicture role suspended createdAt")
      .lean(),
    User.countDocuments(filter),
  ]);

  listResponse(res, items, total, page, limit);
});

const updateRole = asyncHandler(async (req, res) => {
  const role = req.body.role === "admin" ? "admin" : "user";
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true })
    .select("firstName lastName username email role suspended");

  if (!user) {
    return res.status(404).json({ success: false, message: "That account no longer exists." });
  }

  res.json({ success: true, message: `${user.username} is now ${role}.`, item: user });
});

const updateSuspended = asyncHandler(async (req, res) => {
  const suspended = Boolean(req.body.suspended);
  const user = await User.findByIdAndUpdate(req.params.id, { suspended }, { new: true })
    .select("firstName lastName username email role suspended");

  if (!user) {
    return res.status(404).json({ success: false, message: "That account no longer exists." });
  }

  res.json({
    success: true,
    message: suspended ? `${user.username} is suspended.` : `${user.username} is active again.`,
    item: user,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) {
    return res.status(400).json({ success: false, message: "You can't delete your own admin account." });
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: "That account no longer exists." });
  }

  res.json({ success: true, message: `${user.username} was deleted.` });
});

const listPosts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req);
  const search = String(req.query.search || "").trim();
  const filter = search ? { content: { $regex: search, $options: "i" } } : {};

  const [items, total] = await Promise.all([
    Post.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("author", "firstName lastName username profilePicture")
      .lean(),
    Post.countDocuments(filter),
  ]);

  listResponse(res, items, total, page, limit);
});

const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findByIdAndDelete(req.params.id);
  if (!post) {
    return res.status(404).json({ success: false, message: "That post no longer exists." });
  }
  await Comment.deleteMany({ post: post._id });
  res.json({ success: true, message: "Post deleted." });
});

const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findByIdAndDelete(req.params.id);
  if (!comment) {
    return res.status(404).json({ success: false, message: "That comment no longer exists." });
  }
  res.json({ success: true, message: "Comment deleted." });
});

const listComments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req);
  const [items, total] = await Promise.all([
    Comment.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("author", "firstName lastName username")
      .populate("post", "content")
      .lean(),
    Comment.countDocuments(),
  ]);
  listResponse(res, items, total, page, limit);
});

const listListings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req);
  const search = String(req.query.search || "").trim();
  const filter = search ? { title: { $regex: search, $options: "i" } } : {};

  const [items, total] = await Promise.all([
    Listing.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("seller", "firstName lastName username")
      .lean(),
    Listing.countDocuments(filter),
  ]);
  listResponse(res, items, total, page, limit);
});

const deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findByIdAndDelete(req.params.id);
  if (!listing) {
    return res.status(404).json({ success: false, message: "That listing no longer exists." });
  }
  res.json({ success: true, message: "Listing deleted." });
});

const listGroups = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req);
  const [items, total] = await Promise.all([
    Group.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Group.countDocuments(),
  ]);
  listResponse(res, items, total, page, limit);
});

const deleteGroup = asyncHandler(async (req, res) => {
  const group = await Group.findByIdAndDelete(req.params.id);
  if (!group) {
    return res.status(404).json({ success: false, message: "That group no longer exists." });
  }
  res.json({ success: true, message: "Group deleted." });
});

const listEvents = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req);
  const [items, total] = await Promise.all([
    Event.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Event.countDocuments(),
  ]);
  listResponse(res, items, total, page, limit);
});

const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) {
    return res.status(404).json({ success: false, message: "That event no longer exists." });
  }
  res.json({ success: true, message: "Event deleted." });
});

module.exports = {
  overview,
  listUsers,
  updateRole,
  updateSuspended,
  deleteUser,
  listPosts,
  deletePost,
  listComments,
  deleteComment,
  listListings,
  deleteListing,
  listGroups,
  deleteGroup,
  listEvents,
  deleteEvent,
};
