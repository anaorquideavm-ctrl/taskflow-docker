const { Router } = require('express');
const { isValidObjectId } = require('mongoose');
const Tarea = require('../models/Tarea');
const { logger } = require('../logger');

const router = Router();

const validarId = (req, res, next) =>
  isValidObjectId(req.params.id) ? next() : res.status(400).json({ error: 'Id no válido' });

router.get('/', async (req, res, next) => {
  try {
    res.json(await Tarea.find().sort({ creadaEn: -1 }));
  } catch (err) { next(err); }
});

router.get('/:id', validarId, async (req, res, next) => {
  try {
    const tarea = await Tarea.findById(req.params.id);
    tarea ? res.json(tarea) : res.status(404).json({ error: 'Tarea no encontrada' });
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const { titulo, prioridad } = req.body;
    if (!titulo || !titulo.trim()) return res.status(400).json({ error: 'El título es obligatorio' });
    const tarea = await Tarea.create({ titulo, prioridad });
    logger.info({ taskId: tarea._id, prioridad: tarea.prioridad }, 'Tarea creada');
    res.status(201).json(tarea);
  } catch (err) { next(err); }
});

router.patch('/:id', validarId, async (req, res, next) => {
  try {
    const { titulo, completada, prioridad } = req.body;
    const tarea = await Tarea.findByIdAndUpdate(
      req.params.id,
      { $set: Object.fromEntries(Object.entries({ titulo, completada, prioridad }).filter(([, v]) => v !== undefined)) },
      { new: true, runValidators: true }
    );
    if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' });
    logger.info({ taskId: tarea._id, completada: tarea.completada }, 'Tarea actualizada');
    res.json(tarea);
  } catch (err) { next(err); }
});

router.delete('/:id', validarId, async (req, res, next) => {
  try {
    const tarea = await Tarea.findByIdAndDelete(req.params.id);
    if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' });
    logger.info({ taskId: req.params.id }, 'Tarea eliminada');
    res.status(204).end();
  } catch (err) { next(err); }
});

router.use((err, req, res, _next) => {
  logger.error({ err: err.message, path: req.originalUrl }, 'Error en ruta de tareas');
  res.status(err.name === 'ValidationError' ? 400 : 500).json({ error: err.message });
});

module.exports = router;
