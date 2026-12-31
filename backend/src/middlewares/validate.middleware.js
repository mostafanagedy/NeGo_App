const FRIENDLY = {
  "any.required": (d) => `${label(d)} is required.`,
  "string.empty": (d) => `${label(d)} can't be empty.`,
  "string.min": (d) => `${label(d)} must be at least ${d.context.limit} characters.`,
  "string.max": (d) => `${label(d)} must be ${d.context.limit} characters or fewer.`,
  "string.email": () => "Please enter a valid email address.",
  "string.pattern.base": (d) => `${label(d)} isn't in the right format.`,
  "number.min": (d) => `${label(d)} must be at least ${d.context.limit}.`,
  "number.max": (d) => `${label(d)} must be ${d.context.limit} or less.`,
  "any.only": (d) => `${label(d)} must be one of the allowed values.`,
  "string.uri": () => "Please enter a valid link.",
};

function label(detail) {
  const key = (detail.path && detail.path[0]) || "This field";
  const words = String(key)
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((detail) => {
        const mapper = FRIENDLY[detail.type];
        return mapper ? mapper(detail) : `${label(detail)} isn't valid.`;
      });

      return res.status(400).json({
        success: false,
        message: details[0],
        errors: details,
      });
    }

    next();
  };
};

module.exports = validate;
