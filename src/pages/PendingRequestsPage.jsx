import { useEffect, useState } from 'react';
import { Container, Card, Badge, Button, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const STATUS_MAP = {
  PENDING_ECONOMY:     { label: 'Dir. Económico',  bg: 'warning' },
  PENDING_ENTITY_HEAD: { label: 'Jefe de Entidad', bg: 'info'    },
  PENDING_SPECIALIST:  { label: 'Especialista',    bg: 'primary' },
};

export default function PendingRequestsPage() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    // Llama al endpoint correcto del backend: /requests/pending
    api.get('/requests/pending')
      .then((res) => setRequests(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <Container fluid className="px-4">
      <div className="mb-4">
                <h4 className="fw-bold mb-1"><i className="bi bi-clock-history me-2" aria-hidden="true"></i>Pendientes de Aprobaci?n</h4>
        <p className="text-muted mb-0" style={{ fontSize: 13 }}>
          Solicitudes que requieren su revisión y aprobación
        </p>
      </div>

      <Card className="border-0 shadow-sm" style={{ borderRadius: 12 }}>
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <div style={{ fontSize: 48, marginBottom: 8 }}><i className="bi bi-check2-circle" aria-hidden="true"></i></div>
              <p className="fw-semibold mb-1">No hay solicitudes pendientes</p>
              <p style={{ fontSize: 13 }}>Todas las solicitudes han sido procesadas</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead style={{ background: '#f8f9fa' }}>
                  <tr>
                    <th className="px-4 py-3 fw-semibold" style={{ fontSize: 13 }}>N° Solicitud</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}>Programa</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}>Entidad</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}>Monto</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}>Etapa actual</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}>Fecha</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => {
                    const status = STATUS_MAP[req.status] ?? { label: req.status, bg: 'secondary' };
                    return (
                      <tr key={req.id} style={{ verticalAlign: 'middle' }}>
                        <td className="px-4 py-3" style={{ fontSize: 13, fontFamily: 'monospace', fontWeight: 600 }}>
                          {req.requestNumber}
                        </td>
                        <td className="py-3" style={{ fontSize: 13 }}>
                          {req.program.length > 40 ? req.program.slice(0, 40) + '…' : req.program}
                        </td>
                        <td className="py-3" style={{ fontSize: 13 }}>
                          {req.entity?.name?.length > 28
                            ? req.entity.name.slice(0, 28) + '…'
                            : req.entity?.name}
                        </td>
                        <td className="py-3" style={{ fontSize: 13, fontWeight: 600 }}>
                          ${req.amount.toLocaleString('es-CU')}
                        </td>
                        <td className="py-3">
                          <Badge bg={status.bg} style={{ fontSize: 11 }}>
                            {status.label}
                          </Badge>
                        </td>
                        <td className="py-3" style={{ fontSize: 12, color: '#666' }}>
                          {new Date(req.createdAt).toLocaleDateString('es-CU')}
                        </td>
                        <td className="py-3 pe-4">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => navigate(`/solicitudes/${req.id}`)}
                            style={{ fontSize: 12, borderRadius: 6 }}
                          >
                            Revisar
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
