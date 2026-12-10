import { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Row, Col, Alert, Spinner, Badge } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

const INVESTMENT_TYPES = [
  'Equipamiento Tecnológico',
  'Infraestructura Física',
  'Proyectos de Desarrollo Estratégico',
  'Equipamiento de Oficina',
  'Vehículos y Transporte',
  'Otro',
];

export default function EditRequestPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [original, setOriginal] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState('');

  const [form, setForm] = useState({
    program:          '',
    investmentType:   '',
    description:      '',
    amount:           '',
    provider:         '',
    destination:      '',
    justification:    '',
    isReplacement:    false,
    providerOfferUrl: '',
  });

  // Cargar la solicitud rechazada
  useEffect(() => {
    api.get(`/requests/${id}`)
      .then((res) => {
        const r = res.data;

        // Verificar que esté rechazada
        if (r.status !== 'REJECTED') {
          navigate(`/solicitudes/${id}`);
          return;
        }

        setOriginal(r);
        setForm({
          program:          r.program,
          investmentType:   r.investmentType,
          description:      r.description,
          amount:           r.amount.toString(),
          provider:         r.provider,
          destination:      r.destination,
          justification:    r.justification,
          isReplacement:    r.isReplacement,
          providerOfferUrl: r.providerOfferUrl ?? '',
        });
      })
      .catch(() => setError('No se pudo cargar la solicitud.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const isValid = () =>
    form.program && form.investmentType && form.description &&
    parseFloat(form.amount) > 0 && form.provider &&
    form.destination && form.justification;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = { ...form, amount: parseFloat(form.amount) };
      await api.patch(`/requests/${id}/resubmit`, payload);
      navigate(`/solicitudes/${id}`);
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join('. ') : msg || 'Error al reenviar la solicitud.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
  );

  if (error && !original) return (
    <Container className="px-4"><Alert variant="danger">{error}</Alert></Container>
  );

  return (
    <Container className="px-4" style={{ maxWidth: 860 }}>
      <div className="mb-4">
        <button
          className="btn btn-link p-0 text-muted mb-2"
          style={{ fontSize: 13, textDecoration: 'none' }}
          onClick={() => navigate(`/solicitudes/${id}`)}
        >
          <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Volver al detalle
        </button>
        <div className="d-flex align-items-center gap-2 mb-1">
          <h4 className="fw-bold mb-0"><i className="bi bi-pencil-square me-2" aria-hidden="true"></i>Corregir Solicitud</h4>
          <Badge bg="secondary" style={{ fontSize: 12 }}>{original?.requestNumber}</Badge>
        </div>
        <p className="text-muted mb-0" style={{ fontSize: 13 }}>
          Corrija los campos indicados y reenvíe la solicitud al flujo de aprobación.
        </p>
      </div>

      {original?.rejectionReason && (
        <Alert variant="danger" className="mb-4" style={{ borderRadius: 12 }}>
          <div className="fw-semibold mb-1"><i className="bi bi-x-circle me-1" aria-hidden="true"></i>Motivo del rechazo:</div>
          <div>{original.rejectionReason}</div>
          {original.rejectionObservations && (
            <div className="mt-2 pt-2 border-top border-danger-subtle">
              <div className="fw-semibold mb-1">Observaciones:</div>
              <div style={{ fontSize: 13 }}>{original.rejectionObservations}</div>
            </div>
          )}
        </Alert>
      )}

      {error && <Alert variant="danger" style={{ fontSize: 13 }}>{error}</Alert>}

      <Form onSubmit={handleSubmit}>
        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: 12 }}>
          <Card.Header className="bg-white border-0 pt-4 px-4 pb-0">
            <h6 className="fw-bold mb-0" style={{ color: '#0a2d50' }}><i className="bi bi-info-circle me-2" aria-hidden="true"></i>Informaci?n General</h6>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="g-3">
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                    Entidad
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={original?.entity?.name ?? ''}
                    disabled
                    style={{ fontSize: 13, background: '#f8f9fa' }}
                  />
                  <Form.Text className="text-muted" style={{ fontSize: 11 }}>
                    La entidad no puede modificarse.
                  </Form.Text>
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
            <h6 className="fw-bold mb-0" style={{ color: '#0a2d50' }}><i className="bi bi-cash-stack me-2" aria-hidden="true"></i>Datos Financieros y de Proveedor</h6>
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
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: 12 }}>
          <Card.Header className="bg-white border-0 pt-4 px-4 pb-0">
            <h6 className="fw-bold mb-0" style={{ color: '#0a2d50' }}><i className="bi bi-journal-text me-2" aria-hidden="true"></i>Fundamentaci?n</h6>
          </Card.Header>
          <Card.Body className="p-4">
            <Form.Group>
              <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>
                Justificación <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                name="justification"
                value={form.justification}
                onChange={handleChange}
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
            onClick={() => navigate(`/solicitudes/${id}`)}
            disabled={saving}
            style={{ borderRadius: 8, fontSize: 14 }}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={saving || !isValid()}
            style={{
              background: 'linear-gradient(90deg, #0a2d50, #1565a0)',
              border: 'none', borderRadius: 8, fontSize: 14, minWidth: 180,
            }}
          >
            {saving ? (
              <><Spinner animation="border" size="sm" className="me-2" />Reenviando...</>
            ) : <><i className="bi bi-send me-1" aria-hidden="true"></i>Corregir y Reenviar</>}
          </Button>
        </div>
      </Form>
    </Container>
  );
}
