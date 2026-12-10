import { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const INVESTMENT_TYPES = [
  'Equipamiento Tecnológico',
  'Infraestructura Física',
  'Proyectos de Desarrollo Estratégico',
  'Equipamiento de Oficina',
  'Vehículos y Transporte',
  'Otro',
];

export default function NewRequestPage() {
  const navigate = useNavigate();
  const [entities, setEntities] = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [form, setForm] = useState({
    entityId:       '',
    program:        '',
    investmentType: '',
    description:    '',
    amount:         '',
    provider:       '',
    destination:    '',
    justification:  '',
    isReplacement:  false,
    providerOfferUrl: '',
  });

  useEffect(() => {
    api.get('/entities').then((res) => setEntities(res.data)).catch(console.error);
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const isValid = () =>
    form.entityId && form.program && form.investmentType &&
    form.description && form.amount > 0 && form.provider &&
    form.destination && form.justification;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { ...form, amount: parseFloat(form.amount) };
      const res = await api.post('/requests', payload);
      navigate(`/solicitudes/${res.data.id}`);
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join('. ') : msg || 'Error al crear la solicitud.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="px-4" style={{ maxWidth: 860 }}>
      <div className="mb-4">
        <button
          className="btn btn-link p-0 text-muted mb-2"
          style={{ fontSize: 13, textDecoration: 'none' }}
          onClick={() => navigate('/solicitudes')}
        >
          <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Volver a solicitudes
        </button>
        <h4 className="fw-bold mb-1">Nueva Solicitud de Inversión</h4>
        <p className="text-muted mb-0" style={{ fontSize: 13 }}>
          Complete todos los campos requeridos para crear la solicitud.
        </p>
      </div>

      {error && <Alert variant="danger" style={{ fontSize: 13 }}>{error}</Alert>}

      <Form onSubmit={handleSubmit}>
        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: 12 }}>
          <Card.Header className="bg-white border-0 pt-4 px-4 pb-0">
            <h6 className="fw-bold mb-0" style={{ color: '#0a2d50' }}><i className="bi bi-info-circle me-2" aria-hidden="true"></i>Informaci?n General
            </h6>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="g-3">
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                    Entidad <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    name="entityId"
                    value={form.entityId}
                    onChange={handleChange}
                    required
                    style={{ fontSize: 13 }}
                  >
                    <option value="">Seleccione una entidad...</option>
                    {entities.map((e) => (
                      <option key={e.id} value={e.id}>
                        [{e.code}] {e.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                    Tipo de Inversión <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    name="investmentType"
                    value={form.investmentType}
                    onChange={handleChange}
                    required
                    style={{ fontSize: 13 }}
                  >
                    <option value="">Seleccione un tipo...</option>
                    {INVESTMENT_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col xs={12}>
                <Form.Group>
                  <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                    Programa <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="program"
                    value={form.program}
                    onChange={handleChange}
                    placeholder="Ej: Programa de Modernización Tecnológica 2025"
                    required
                    style={{ fontSize: 13 }}
                  />
                </Form.Group>
              </Col>

              <Col xs={12}>
                <Form.Group>
                  <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                    Descripción <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Descripción breve de lo que se va a adquirir o ejecutar"
                    required
                    style={{ fontSize: 13 }}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: 12 }}>
          <Card.Header className="bg-white border-0 pt-4 px-4 pb-0">
            <h6 className="fw-bold mb-0" style={{ color: '#0a2d50' }}><i className="bi bi-cash-stack me-2" aria-hidden="true"></i>Datos Financieros y de Proveedor
            </h6>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="g-3">
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                    Monto (USD) <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="number"
                    name="amount"
                    value={form.amount}
                    onChange={handleChange}
                    placeholder="0.00"
                    min="0.01"
                    step="0.01"
                    required
                    style={{ fontSize: 13 }}
                  />
                </Form.Group>
              </Col>

              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                    Proveedor <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="provider"
                    value={form.provider}
                    onChange={handleChange}
                    placeholder="Nombre del proveedor"
                    required
                    style={{ fontSize: 13 }}
                  />
                </Form.Group>
              </Col>

              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                    Destino <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    name="destination"
                    value={form.destination}
                    onChange={handleChange}
                    required
                    style={{ fontSize: 13 }}
                  >
                    <option value="">Seleccione...</option>
                    <option value="Activos nuevos">Activos nuevos</option>
                    <option value="Reposición">Reposición</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col xs={12} md={6}>
                <Form.Group className="mt-md-4 pt-md-2">
                  <Form.Check
                    type="checkbox"
                    name="isReplacement"
                    checked={form.isReplacement}
                    onChange={handleChange}
                    label="Es reposición de equipo existente"
                    style={{ fontSize: 13 }}
                  />
                </Form.Group>
              </Col>

              <Col xs={12}>
                <Form.Group>
                  <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                    URL Oferta del Proveedor
                  </Form.Label>
                  <Form.Control
                    type="url"
                    name="providerOfferUrl"
                    value={form.providerOfferUrl}
                    onChange={handleChange}
                    placeholder="https://..."
                    style={{ fontSize: 13 }}
                  />
                  <Form.Text className="text-muted" style={{ fontSize: 12 }}>
                    Opcional. Enlace al documento de oferta del proveedor.
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: 12 }}>
          <Card.Header className="bg-white border-0 pt-4 px-4 pb-0">
            <h6 className="fw-bold mb-0" style={{ color: '#0a2d50' }}><i className="bi bi-journal-text me-2" aria-hidden="true"></i>Fundamentaci?n
            </h6>
          </Card.Header>
          <Card.Body className="p-4">
            <Form.Group>
              <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                Justificación de la solicitud <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                name="justification"
                value={form.justification}
                onChange={handleChange}
                placeholder="Explique en detalle por qué esta inversión es necesaria, qué problema resuelve y cuál es su impacto esperado para la entidad..."
                required
                style={{ fontSize: 13 }}
              />
              <Form.Text className="text-muted" style={{ fontSize: 12 }}>
                {form.justification.length} caracteres
              </Form.Text>
            </Form.Group>
          </Card.Body>
        </Card>

        <div className="d-flex justify-content-end gap-2 mb-5">
          <Button
            variant="outline-secondary"
            onClick={() => navigate('/solicitudes')}
            disabled={loading}
            style={{ borderRadius: 8, fontSize: 14 }}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={loading || !isValid()}
            style={{
              background: 'linear-gradient(90deg, #0a2d50, #1565a0)',
              border: 'none', borderRadius: 8, fontSize: 14, minWidth: 160,
            }}
          >
            {loading ? (
              <><Spinner animation="border" size="sm" className="me-2" />Creando...</>
            ) : <><i className="bi bi-save me-1" aria-hidden="true"></i>Guardar Solicitud</>}
          </Button>
        </div>
      </Form>
    </Container>
  );
}
