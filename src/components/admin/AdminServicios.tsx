import { useEffect, useState } from "react";
import { apiFetch } from "../../api";

interface Servicio {
  id: number;
  nombre: string;
  precio: number;
}

export default function AdminServicios() {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [preciosIniciales, setPreciosIniciales] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchServicios();
  }, []);

  const fetchServicios = async () => {
    try {
      const res = await apiFetch("/admin/servicios", {
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("No se pudieron cargar los servicios");
      }
      const data = await res.json();
      setServicios(data);
      setPreciosIniciales(
        Object.fromEntries(data.map((servicio: Servicio) => [servicio.id, servicio.precio])),
      );
    } catch (err) {
      console.error("Error cargando servicios", err);
    } finally {
      setLoading(false);
    }
  };

  const actualizarTodosLosServicios = async () => {
    const serviciosModificados = servicios.filter(
      (servicio) => preciosIniciales[servicio.id] !== servicio.precio,
    );

    if (serviciosModificados.length === 0) {
      alert("No hay cambios de precios para guardar.");
      return;
    }

    const servicioInvalido = serviciosModificados.find(
      (servicio) => !Number.isFinite(servicio.precio) || servicio.precio <= 0,
    );
    if (servicioInvalido) {
      alert(`El precio de “${servicioInvalido.nombre}” debe ser mayor a cero.`);
      return;
    }

    setSaving(true);

    try {
      for (const servicio of serviciosModificados) {
        const res = await apiFetch(`/admin/servicios/${servicio.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ precio: servicio.precio }),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => null);
          const detalle = body?.detail || `Error HTTP ${res.status}`;
          throw new Error(`No se pudo actualizar “${servicio.nombre}”: ${detalle}`);
        }
      }

      setPreciosIniciales(
        Object.fromEntries(servicios.map((servicio) => [servicio.id, servicio.precio])),
      );
      alert("Los precios se actualizaron correctamente.");
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Error al actualizar servicios");
    } finally {
      setSaving(false);
    }
  };

  const updateField = (id: number, field: keyof Servicio, value: any) => {
    setServicios((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    );
  };

  if (loading) return <p>Cargando servicios...</p>;

  return (
    <section className="admin-servicios-section">
      <h2>Servicios y Precios</h2>

      <table className="admin-table-servicios">
        <thead>
          <tr>
            <th>Servicio</th>
            <th>modificar Precio</th>
          </tr>
        </thead>
        <tbody>
          {servicios.map((s) => (
            <tr key={s.id}>
              <td>{s.nombre}</td>
              <td>
                <input
                  type="number"
                  min={1}
                  value={s.precio}
                  onChange={(e) =>
                    updateField(s.id, "precio", Number(e.target.value))
                  }
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        className="btn-secondary"
        onClick={actualizarTodosLosServicios}
        disabled={saving}
        style={{ marginTop: 20 }}
      >
        {saving ? "Guardando cambios..." : "Guardar todos los cambios"}
      </button>
    </section>
  );
}
