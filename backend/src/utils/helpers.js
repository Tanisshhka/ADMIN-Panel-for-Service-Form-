export const pick = (obj, keys) =>
  keys.reduce((acc, key) => ({ ...acc, [key]: obj[key] }), {});

export const findById = (collection, id) => collection.find((item) => item.id === id);

export const paginate = (items, page = 1, limit = 20) => {
  const offset = (page - 1) * limit;
  return {
    items: items.slice(offset, offset + limit),
    page: Number(page),
    limit: Number(limit),
    total: items.length,
    totalPages: Math.ceil(items.length / limit),
  };
};
