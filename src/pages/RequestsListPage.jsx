import { useEffect, useState } from 'react';
import { Container, Card, Badge, Button, Form, Row, Col, Spinner, InputGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const STATUS_MAP = {
  DRAFT:               { label: 'Borrador',           bg: 'secondary' },
  PENDING_ECONOMY:     { label: 'Dir. Económico',     bg: 'warning'   },
  PENDING_ENTITY_HEAD: { label: 'Jefe de Entidad',    bg: 'info'      },
  PENDING_SPECIALIST:  { label: 'Especialista',       bg: 'primary'   },
  APPROVED:            { label: 'Aprobada',           bg: 'success'   },
  REJECTED:            { label: 'Rechazada',          bg: 'danger'    },
};

export default function RequestsListPage() {
  const { isSolicitante } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [filter,   setFilter]   = useState('ALL');

  useEffect(() => {
    api.get('/requests')
      .then((res) => setRequests(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = requests.filter((r) => {
    const matchSearch =
      r.requestNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.program.toLowerCase().includes(search.toLowerCase()) ||
      r.entity?.name?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'ALL' || r.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <Container fluid className="px-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Solicitudes de Inversión</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>
            {requests.length} solicitud{requests.length !== 1 ? 'es' : ''} en total
          </p>
        </div>
        {isSolicitante() && (
          <Button
            onClick={() => navigate('/solicitudes/nueva')}
            style={{
              background: 'linear-gradient(90deg, #0a2d50, #1565a0)',
              border: 'none', borderRadius: 8, fontSize: 14,
            }}
          >
            <i className="bi bi-plus-circle me-1" aria-hidden="true"></i>Nueva Solicitud
          </Button>
        )}
      </div>

      <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: 12 }}>
        <Card.Body className="py-3">
          <Row className="g-2 align-items-center">
            <Col xs={12} md={6}>
              <InputGroup>
                <InputGroup.Text style={{ background: '#f8f9fa', border: '1px solid #dee2e6' }}>
                  <i className="bi bi-search" aria-hidden="true"></i>
                </InputGroup.Text>
                <Form.Control
                  placeholder="Buscar por número, programa o entidad..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ fontSize: 13 }}
                />
              </InputGroup>
            </Col>
            <Col xs={12} md={4}>
              <Form.Select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                style={{ fontSize: 13 }}
              >
                <option value="ALL">Todos los estados</option>
                {Object.entries(STATUS_MAP).map(([key, val]) => (
                  <option key={key} value={key}>{val.label}</option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={12} md={2}>
              <Button
                variant="outline-secondary"
                size="sm"
                className="w-100"
                onClick={() => { setSearch(''); setFilter('ALL'); }}
                style={{ fontSize: 13, borderRadius: 6 }}
              >
                Limpiar
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="border-0 shadow-sm" style={{ borderRadius: 12 }}>
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="text-muted mt-2" style={{ fontSize: 13 }}>Cargando solicitudes...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <div style={{ fontSize: 48, marginBottom: 8 }}><i className="bi bi-inbox" aria-hidden="true"></i></div>
              <p className="mb-1 fw-semibold">No se encontraron solicitudes</p>
              <p style={{ fontSize: 13 }}>Intenta cambiar los filtros de búsqueda</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead style={{ background: '#f8f9fa' }}>
                  <tr>
                    <th className="px-4 py-3 fw-semibold" style={{ fontSize: 13 }}>N° Solicitud</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}>Programa</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}>Entidad</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}>Tipo</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}>Monto</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}>Estado</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}>Fecha</th>
                    <th className="py-3 fw-semibold" style={{ fontSize: 13 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((req) => {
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
                        <td className="py-3" style={{ fontSize: 13 }}>
                          {req.investmentType}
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
                            Ver detalle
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
