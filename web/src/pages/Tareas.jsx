import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarTareas, crearTarea, actualizarTarea, eliminarTarea } from '../api.js';

export default function Tareas() {
  const [tareas, setTareas] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [prioridad, setPrioridad] = useState('media');
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [filtroPrioridad, setFiltroPrioridad] = useState('todas');
  const [busqueda, setBusqueda] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [ocupadas, setOcupadas] = useState({});

  const cargar = () =>
    listarTareas()
      .then((datos) => {
        setTareas(Array.isArray(datos) ? datos : []);
        setError('');
      })
      .catch((e) => setError(`No se pudo conectar con la API: ${e.message}`))
      .finally(() => setCargando(false));

  useEffect(() => {
    cargar();
  }, []);

  const agregar = async (e) => {
    e.preventDefault();
    const limpio = titulo.trim();
    if (!limpio || enviando) return;
    setEnviando(true);
    setError('');
    try {
      await crearTarea({ titulo: limpio, prioridad });
      setTitulo('');
      setPrioridad('media');
      await cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const setOcupada = (id, activo) => {
    setOcupadas((prev) => ({ ...prev, [id]: activo }));
  };

  const alternar = async (t) => {
    setOcupada(t._id, true);
    setError('');
    try {
      await actualizarTarea(t._id, { completada: !t.completada });
      await cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupada(t._id, false);
    }
  };

  const borrar = async (t) => {
    setOcupada(t._id, true);
    setError('');
    try {
      await eliminarTarea(t._id);
      await cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupada(t._id, false);
    }
  };

  const total = tareas.length;
  const completadas = tareas.filter((t) => t.completada).length;
  const pendientes = total - completadas;
  const porcentajeCompletado = total > 0 ? Math.round((completadas / total) * 100) : 0;

  const tareasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return tareas.filter((t) => {
      if (filtroEstado === 'pendientes' && t.completada) return false;
      if (filtroEstado === 'completadas' && !t.completada) return false;
      if (filtroPrioridad !== 'todas' && t.prioridad !== filtroPrioridad) return false;
      if (q && !String(t.titulo || '').toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tareas, filtroEstado, filtroPrioridad, busqueda]);

  return (
    <section className="workspace">
      <div className="hero-header">
        <div>
          <span className="eyebrow">Panel de productividad</span>
          <h1>Tareas</h1>
          <p className="resumen">
            {total} tareas · {pendientes} pendientes
          </p>
        </div>

        <div className="progreso-box" aria-label="Progreso de tareas completadas">
          <div className="progreso-top">
            <span>Progreso</span>
            <strong>{porcentajeCompletado}%</strong>
          </div>
          <div className="progreso-track">
            <div className="progreso-fill" style={{ width: `${porcentajeCompletado}%` }} />
          </div>
        </div>
      </div>

      <div className="metricas-grid">
        <div className="metrica-card">
          <span className="metrica-label">Total</span>
          <strong className="metrica-valor">{total}</strong>
        </div>
        <div className="metrica-card">
          <span className="metrica-label">Pendientes</span>
          <strong className="metrica-valor texto-ambar">{pendientes}</strong>
        </div>
        <div className="metrica-card">
          <span className="metrica-label">Completadas</span>
          <strong className="metrica-valor texto-verde">{completadas}</strong>
        </div>
      </div>

      <form onSubmit={agregar} className="formulario card-elevada" aria-label="Crear nueva tarea">
        <div className="campo-titulo">
          <label htmlFor="nuevo-titulo" className="sr-only">
            Título de la tarea
          </label>
          <input
            id="nuevo-titulo"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Nueva tarea..."
            disabled={enviando}
          />
        </div>

        <div className="controles-form">
          <label htmlFor="nueva-prioridad" className="sr-only">
            Prioridad
          </label>
          <select
            id="nueva-prioridad"
            value={prioridad}
            onChange={(e) => setPrioridad(e.target.value)}
            disabled={enviando}
          >
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
          </select>

          <button type="submit" className="btn-primario" disabled={enviando || !titulo.trim()}>
            {enviando ? 'Agregando...' : 'Agregar'}
          </button>
        </div>
      </form>

      <div className="barra-filtros card-elevada">
        <div className="filtros-estado" role="group" aria-label="Filtrar por estado">
          <button
            type="button"
            className={`filtro-pill ${filtroEstado === 'todas' ? 'activo' : ''}`}
            onClick={() => setFiltroEstado('todas')}
          >
            Todas ({total})
          </button>
          <button
            type="button"
            className={`filtro-pill ${filtroEstado === 'pendientes' ? 'activo' : ''}`}
            onClick={() => setFiltroEstado('pendientes')}
          >
            Pendientes ({pendientes})
          </button>
          <button
            type="button"
            className={`filtro-pill ${filtroEstado === 'completadas' ? 'activo' : ''}`}
            onClick={() => setFiltroEstado('completadas')}
          >
            Completadas ({completadas})
          </button>
        </div>

        <div className="filtros-secundarios">
          <input
            type="search"
            className="input-buscar"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar tarea..."
            aria-label="Buscar tarea"
          />
          <select
            className="select-filtro"
            value={filtroPrioridad}
            onChange={(e) => setFiltroPrioridad(e.target.value)}
            aria-label="Filtrar por prioridad"
          >
            <option value="todas">Prioridad: Todas</option>
            <option value="alta">Prioridad: Alta</option>
            <option value="media">Prioridad: Media</option>
            <option value="baja">Prioridad: Baja</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="alerta-error" role="alert">
          <span className="alerta-icono" aria-hidden="true">!</span>
          <div className="alerta-texto">{error}</div>
          <button type="button" className="btn-reintentar" onClick={() => cargar()}>
            Reintentar
          </button>
        </div>
      )}

      {cargando && (
        <div className="esqueletos" aria-live="polite">
          <div className="esqueleto-fila" />
          <div className="esqueleto-fila" />
          <div className="esqueleto-fila" />
        </div>
      )}

      {!cargando && tareasFiltradas.length === 0 && (
        <div className="panel-vacio card-elevada">
          <p className="vacio-titulo">
            {total === 0 ? 'Aún no hay tareas registradas' : 'No hay tareas que coincidan con el filtro'}
          </p>
          <p className="muted">
            {total === 0
              ? 'Crea tu primera tarea arriba para empezar a organizar tu flujo de trabajo.'
              : 'Prueba limpiando la búsqueda o cambiando los filtros de estado y prioridad.'}
          </p>
          {total > 0 && (
            <button
              type="button"
              className="btn-secundario"
              onClick={() => {
                setBusqueda('');
                setFiltroEstado('todas');
                setFiltroPrioridad('todas');
              }}
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {!cargando && tareasFiltradas.length > 0 && (
        <ul className="lista">
          {tareasFiltradas.map((t) => {
            const enProceso = Boolean(ocupadas[t._id]);
            return (
              <li key={t._id} className={`tarea-item ${t.completada ? 'hecha' : ''}`}>
                <label className="checkbox-wrap">
                  <input
                    type="checkbox"
                    checked={Boolean(t.completada)}
                    disabled={enProceso}
                    onChange={() => alternar(t)}
                    aria-label={`Marcar "${t.titulo}" como ${t.completada ? 'pendiente' : 'completada'}`}
                  />
                  <span className="checkmark" aria-hidden="true" />
                </label>

                <div className="tarea-cuerpo">
                  <Link to={`/tareas/${t._id}`} className="titulo">
                    {t.titulo}
                  </Link>
                  <div className="tarea-meta">
                    <span className={`estado-texto ${t.completada ? 'completada' : 'pendiente'}`}>
                      {t.completada ? 'Completada' : 'Pendiente'}
                    </span>
                    {t.creadaEn && (
                      <>
                        <span className="meta-dot">·</span>
                        <time dateTime={t.creadaEn}>
                          {new Date(t.creadaEn).toLocaleDateString('es-DO', {
                            day: '2-digit',
                            month: 'short',
                          })}
                        </time>
                      </>
                    )}
                  </div>
                </div>

                <span className={`chip ${t.prioridad || 'media'}`}>{t.prioridad || 'media'}</span>

                <Link to={`/tareas/${t._id}`} className="btn-detalle" title="Ver detalle">
                  Detalle
                </Link>

                <button
                  type="button"
                  className="borrar"
                  disabled={enProceso}
                  onClick={() => borrar(t)}
                  title="Eliminar tarea"
                  aria-label={`Eliminar tarea "${t.titulo}"`}
                >
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
