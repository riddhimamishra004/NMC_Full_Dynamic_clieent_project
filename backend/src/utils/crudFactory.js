import { Router } from 'express';
import { asyncHandler } from './asyncHandler.js';

/**
 * Builds a full set of list/get/create/update/delete/bulk handlers for a
 * Mongoose model, with search + filter + sort + pagination baked in.
 *
 * @param {import('mongoose').Model} Model
 * @param {object} opts
 * @param {string[]} opts.searchFields   fields matched by the free-text `search` query param
 * @param {string[]} opts.allowedFilters query params that map straight to an equality filter (e.g. 'status', 'categoryId')
 * @param {string[]} opts.populate       fields to populate on list/getOne
 * @param {string}   opts.defaultSort    default sort expression (mongoose sort string)
 */
export function createCrud(Model, opts = {}) {
  const { searchFields = [], allowedFilters = [], populate = [], defaultSort = '-createdAt' } = opts;

  const list = asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, search = '', sort = defaultSort } = req.query;
    const query = {};

    if (search && searchFields.length) {
      query.$or = searchFields.map((f) => ({ [f]: { $regex: search, $options: 'i' } }));
    }
    allowedFilters.forEach((f) => {
      if (req.query[f] !== undefined && req.query[f] !== '') query[f] = req.query[f];
    });

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.min(Number(limit) || 20, 200);
    const skip = (pageNum - 1) * limitNum;

    let q = Model.find(query).sort(sort).skip(skip).limit(limitNum);
    populate.forEach((p) => { q = q.populate(p); });

    const [items, total] = await Promise.all([q.exec(), Model.countDocuments(query)]);
    res.json({ items, total, page: pageNum, pages: Math.max(Math.ceil(total / limitNum), 1) });
  });

  const getOne = asyncHandler(async (req, res) => {
    let q = Model.findById(req.params.id);
    populate.forEach((p) => { q = q.populate(p); });
    const doc = await q.exec();
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  });

  const create = asyncHandler(async (req, res) => {
    const doc = await Model.create(req.body);
    res.status(201).json(doc);
  });

  const update = asyncHandler(async (req, res) => {
    const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  });

  const remove = asyncHandler(async (req, res) => {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  });

  const bulkRemove = asyncHandler(async (req, res) => {
    const { ids = [] } = req.body;
    if (!ids.length) return res.status(400).json({ message: 'No ids provided' });
    await Model.deleteMany({ _id: { $in: ids } });
    res.json({ message: `${ids.length} item(s) deleted` });
  });

  const bulkStatus = asyncHandler(async (req, res) => {
    const { ids = [], status } = req.body;
    if (!ids.length || !status) return res.status(400).json({ message: 'ids and status are required' });
    await Model.updateMany({ _id: { $in: ids } }, { $set: { status } });
    res.json({ message: `${ids.length} item(s) updated` });
  });

  return { list, getOne, create, update, remove, bulkRemove, bulkStatus };
}

/**
 * Wraps createCrud() handlers in a ready-to-mount Express router.
 * Every route here is expected to sit behind auth middleware applied by the caller.
 */
export function crudRouter(Model, opts = {}) {
  const crud = createCrud(Model, opts);
  const router = Router();

  router.get('/', crud.list);
  router.get('/:id', crud.getOne);
  router.post('/', crud.create);
  router.post('/bulk-delete', crud.bulkRemove);
  router.post('/bulk-status', crud.bulkStatus);
  router.put('/:id', crud.update);
  router.delete('/:id', crud.remove);

  return router;
}
