import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { obtenerTarea, actualizarTarea, eliminarTarea } from '../api.js';

// Ruta /tareas/:id — al recargarla en Nginx sin try_files daría 404
export default function DetalleTarea() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tarea, setTarea] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(false);

  const cargarDetalle = () => {
    setCargando(true);
    obtenerTarea(id)
      .then((data) => {
        setTarea(data);
        setError('');
      })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargarDetalle();
  }, [id]);

  const alternarEstado = async () => {
    if (!tarea || ocupado) return;
    setOcupado(true);
    try {
      const actualizada = await actualizarTarea(tarea._id, { completada: !tarea.completada });
      setTarea(actualizada);
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };

  const borrarTarea = async () => {
    if (!tarea || ocupado) return;
    setOcupado(true);
    try {
      await eliminarTarea(tarea._id);
      navigate('/tareas', { replace: true });
    } catch (e) {
      setError(e.message);
      setOcupado(false);
    }
  };

  return (
    <section className="detalle-seccion">
      <div className="detalle-top">
        <Link to="/tareas" className="btn-volver">
          ← Volver a tareas
        </Link>
      </div>

      {cargando && (
        <div className="detalle card-elevada">
          <div className="esqueleto-fila" />
        </div>
      )}

      {!cargando && error && (
        <div className="alerta-error" role="alert">
          <span className="alerta-icono" aria-hidden="true">!</span>
          <div className="alerta-texto">{error}</div>
        </div>
      )}

      {!cargando && tarea && (
        <article className="detalle card-elevada">
          <div className="detalle-cabecera">
            <div>
              <span className="eyebrow">Detalle de tarea</span>
              <h1 className={tarea.completada ? 'titulo-hecho' : ''}>{tarea.titulo}</h1>
            </div>
            <span className={`chip chip-lg ${tarea.prioridad || 'media'}`}>{tarea.prioridad || 'media'}</span>
          </div>

          <dl className="detalle-grid">
            <div className="detalle-dato">
              <dt>Estado</dt>
              <dd>
                <span className={`estado-badge ${tarea.completada ? 'completada' : 'pendiente'}`}>
                  {tarea.completada ? 'Completada' : 'Pendiente'}
                </span>
              </dd>
            </div>

            <div className="detalle-dato">
              <dt>Prioridad</dt>
              <dd className="texto-capital">{tarea.prioridad || 'media'}</dd>
            </div>

            <div className="detalle-dato">
              <dt>Creada</dt>
              <dd>
                {tarea.creadaEn
                  ? new Date(tarea.creadaEn).toLocaleString('es-DO', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })
                  : 'No disponible'}
              </dd>
            </div>

            <div className="detalle-dato">
              <dt>Identificador</dt>
              <dd>
                <code className="codigo-id">{tarea._id}</code>
              </dd>
            </div>
          </dl>

          <div className="detalle-acciones">
            <button
              type="button"
              className="btn-primario"
              disabled={ocupado}
              onClick={alternarEstado}
            >
              {tarea.completada ? 'Marcar como pendiente' : 'Marcar como completada'}
            </button>

            <button
              type="button"
              className="btn-peligro"
              disabled={ocupado}
              onClick={borrarTarea}
            >
              Eliminar tarea
            </button>
          </div>

          <p className="nota">
            Recarga esta página (F5): si no da 404, el <code>try_files</code> de <code>nginx.conf</code> o el rewrite de Vercel funciona.
          </p>
        </article>
      )}
    </section>
  );
}
