// Shared JSON output: expose `id` and virtuals, hide Mongo internals.
export const toJSON = {
  virtuals: true,
  versionKey: false,
  transform(doc, ret) {
    delete ret._id;
    return ret;
  },
};
