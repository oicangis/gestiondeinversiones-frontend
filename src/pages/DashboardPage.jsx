import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Button, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const STATUS_LABELS = {
  DRAFT:               { label: 'Borrador',           bg: 'secondary' },
  PENDING_ECONOMY:     { label: 'En Dir. Económico',  bg: 'warning'   },
  PENDING_ENTITY_HEAD: { label: 'En Jefe de Entidad', bg: 'info'      },
  PENDING_SPECIALIST:  { label: 'En Especialista',    bg: 'primary'   },
  APPROVED:            { label: 'Aprobada',           bg: 'success'   },
  REJECTED:            { label: 'Rechazada',          bg: 'danger'    },
};

export default function DashboardPage() {
  const { user, isApprover, isSolicitante } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    api.get('/requests')
      .then((res) => setRequests(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Contadores para las tarjetas de resumen
  const counts = {
    total:    requests.length,
    draft:    requests.filter((r) => r.status === 'DRAFT').length,
    pending:  requests.filter((r) =>
      ['PENDING_ECONOMY', 'PENDING_ENTITY_HEAD', 'PENDING_SPECIALIST'].includes(r.status)
    ).length,
    approved: requests.filter((r) => r.status === 'APPROVED').length,
    rejected: requests.filter((r) => r.status === 'REJECTED').length,
  };

  const recentRequests = requests.slice(0, 5);

  return (
    <Container fluid className="px-4">
      <div className="mb-4">
        <h4 className="fw-bold mb-1">
          Buenos días, {user?.firstName} 
        </h4>
        <p className="text-muted mb-0">
          Aquí tienes un resumen del estado actual de las solicitudes.
        </p>
      </div>

      <Row className="g-3 mb-4">
        {[
          { label: 'Total',      value: counts.total,    color: '#0d3b66', icon: 'bi-collection' },
          { label: 'En proceso', value: counts.pending,  color: '#f39c12', icon: 'bi-hourglass-split' },
          { label: 'Aprobadas',  value: counts.approved, color: '#27ae60', icon: 'bi-check-circle' },
          { label: 'Rechazadas', value: counts.rejected, color: '#e74c3c', icon: 'bi-x-circle' },
        ].map((card) => (
          <Col key={card.label} xs={6} lg={3}>
            <Card className="border-0 shadow-sm h-100" style={{ borderRadius: 12 }}>
              <Card.Body className="d-flex align-items-center gap-3">
                <div
                  style={{
                    width: 52, height: 52, borderRadius: 12,
                    background: card.color + '15',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 24, flexShrink: 0, color: card.color,
                  }}
                >
                  <i className={`bi ${card.icon}`} aria-hidden="true"></i>
                </div>
                <div>
                  <div className="fw-bold" style={{ fontSize: 26, lineHeight: 1, color: card.color }}>
                    {loading ? '?' : card.value}
                  </div>
                  <div className="text-muted" style={{ fontSize: 13 }}>{card.label}</div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row className="g-3 mb-4">
        {isSolicitante() && (
          <Col xs={12} md={4}>
            <Card
              className="border-0 shadow-sm h-100 text-center"
              style={{ borderRadius: 12, cursor: 'pointer', transition: 'transform .15s' }}
              onClick={() => navigate('/solicitudes/nueva')}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <Card.Body className="py-4">
                <div style={{ fontSize: 36, marginBottom: 8, color: '#0d3b66' }}><i className="bi bi-plus-circle" aria-hidden="true"></i></div>
                <div className="fw-semibold">Nueva Solicitud</div>
                <div className="text-muted" style={{ fontSize: 13 }}>
                  Crear una nueva solicitud de inversi?n
                </div>
              </Card.Body>
            </Card>
          </Col>
        )}

        <Col xs={12} md={4}>
          <Card
            className="border-0 shadow-sm h-100 text-center"
            style={{ borderRadius: 12, cursor: 'pointer', transition: 'transform .15s' }}
            onClick={() => navigate('/solicitudes')}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <Card.Body className="py-4">
              <div style={{ fontSize: 36, marginBottom: 8, color: '#0d3b66' }}><i className="bi bi-card-list" aria-hidden="true"></i></div>
              <div className="fw-semibold">Mis Solicitudes</div>
              <div className="text-muted" style={{ fontSize: 13 }}>
                Ver todas mis solicitudes
              </div>
            </Card.Body>
          </Card>
        </Col>

        {isApprover() && (
          <Col xs={12} md={4}>
            <Card
              className="border-0 shadow-sm h-100 text-center"
              style={{ borderRadius: 12, cursor: 'pointer', transition: 'transform .15s' }}
              onClick={() => navigate('/solicitudes/pendientes')}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <Card.Body className="py-4">
                <div style={{ fontSize: 36, marginBottom: 8, color: '#f39c12' }}><i className="bi bi-clock-history" aria-hidden="true"></i></div>
                <div className="fw-semibold">Pendientes de Aprobaci?n</div>
                <div className="text-muted" style={{ fontSize: 13 }}>
                  Solicitudes que requieren su revisi?n
                </div>
              </Card.Body>
            </Card>
          </Col>
        )}
      </Row>

  
      <Card className="border-0 shadow-sm" style={{ borderRadius: 12 }}>
        <Card.Header
          className="bg-white border-0 d-flex justify-content-between align-items-center py-3 px-4"
          style={{ borderRadius: '12px 12px 0 0' }}
        >
          <span className="fw-semibold">Solicitudes recientes</span>
          <Button
            variant="outline-primary"
            size="sm"
            onClick={() => navigate('/solicitudes')}
            style={{ borderRadius: 6, fontSize: 13 }}
          >
            Ver todas
          </Button>
        </Card.Header>
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : recentRequests.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <div style={{ fontSize: 48, marginBottom: 8 }}><i className="bi bi-inbox" aria-hidden="true"></i></div>
              <p>No hay solicitudes a?n.</p>
              {isSolicitante() && (
                <Button variant="primary" onClick={() => navigate('/solicitudes/nueva')}>
                  Crear primera solicitud
                </Button>
              )}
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
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}>Estado</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {recentRequests.map((req) => {
                    const status = STATUS_LABELS[req.status] ?? { label: req.status, bg: 'secondary' };
                    return (
                      <tr key={req.id}>
                        <td className="px-4 py-3" style={{ fontSize: 13, fontFamily: 'monospace' }}>
                          {req.requestNumber}
                        </td>
                        <td className="py-3" style={{ fontSize: 13 }}>
                          {req.program.length > 35
                            ? req.program.slice(0, 35) + '…'
                            : req.program}
                        </td>
                        <td className="py-3" style={{ fontSize: 13 }}>
                          {req.entity?.name?.length > 25
                            ? req.entity.name.slice(0, 25) + '…'
                            : req.entity?.name}
                        </td>
                        <td className="py-3" style={{ fontSize: 13 }}>
                          ${req.amount.toLocaleString('es-CU')}
                        </td>
                        <td className="py-3">
                          <Badge bg={status.bg} style={{ fontSize: 11 }}>
                            {status.label}
                          </Badge>
                        </td>
                        <td className="py-3 pe-4">
                          <Button
                            variant="outline-secondary"
                            size="sm"
                            onClick={() => navigate(`/solicitudes/${req.id}`)}
                            style={{ fontSize: 12, borderRadius: 6 }}
                          >
                            Ver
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
