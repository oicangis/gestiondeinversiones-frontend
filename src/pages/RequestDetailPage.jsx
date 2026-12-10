import { useEffect, useState } from 'react';
import { Container, Card, Badge, Button, Row, Col, Spinner, Alert, Modal, Form } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const STATUS_MAP = {
  DRAFT:               { label: 'Borrador',           bg: 'secondary', icon: 'bi-file-earmark' },
  PENDING_ECONOMY:     { label: 'Dir. Econ?mico',     bg: 'warning',   icon: 'bi-hourglass-split' },
  PENDING_ENTITY_HEAD: { label: 'Jefe de Entidad',    bg: 'info',      icon: 'bi-person-check' },
  PENDING_SPECIALIST:  { label: 'Especialista',       bg: 'primary',   icon: 'bi-clipboard-check' },
  APPROVED:            { label: 'Aprobada',           bg: 'success',   icon: 'bi-check-circle' },
  REJECTED:            { label: 'Rechazada',          bg: 'danger',    icon: 'bi-x-circle' },
};

export default function RequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isApprover } = useAuth();

  const [request,  setRequest]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Modal de rechazo
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectForm, setRejectForm] = useState({ rejectionReason: '', rejectionObservations: '' });

  // Modal de asignar número
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [approvalNumber,  setApprovalNumber]  = useState('');

  const fetchRequest = () => {
    setLoading(true);
    api.get(`/requests/${id}`)
      .then((res) => setRequest(res.data))
      .catch(() => setError('No se pudo cargar la solicitud.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRequest(); }, [id]);

  const handleAction = async (action, payload = {}) => {
    setActionLoading(true);
    setError('');
    try {
      await api.patch(`/requests/${id}/${action}`, payload);
      fetchRequest();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join('. ') : msg || 'Error al procesar la acción.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    await handleAction('reject', rejectForm);
    setShowRejectModal(false);
    setRejectForm({ rejectionReason: '', rejectionObservations: '' });
  };

  const handleAssignNumber = async () => {
    await handleAction('assign-number', { approvalNumber });
    setShowAssignModal(false);
    setApprovalNumber('');
  };

  if (loading) return (
    <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
  );

  if (error && !request) return (
    <Container className="px-4"><Alert variant="danger">{error}</Alert></Container>
  );

  const status   = STATUS_MAP[request.status] ?? { label: request.status, bg: 'secondary', icon: 'bi-question-circle' };
  const isCreator = request.creator?.id === user?.id;
  const canSubmit  = isCreator && request.status === 'DRAFT';
  const canApprove = isApprover() && ['PENDING_ECONOMY','PENDING_ENTITY_HEAD','PENDING_SPECIALIST'].includes(request.status);
  const canReject  = isApprover() && ['PENDING_ECONOMY','PENDING_ENTITY_HEAD','PENDING_SPECIALIST'].includes(request.status);
  const canAssign  = isApprover() && request.status === 'APPROVED' && !request.approvalNumber;
  const canResubmit = isCreator && request.status === 'REJECTED';

  return (
    <Container className="px-4" style={{ maxWidth: 900 }}>
      <div className="d-flex justify-content-between align-items-start mb-4 flex-wrap gap-2">
        <div>
          <button
            className="btn btn-link p-0 text-muted mb-2"
            style={{ fontSize: 13, textDecoration: 'none' }}
            onClick={() => navigate('/solicitudes')}
          >
            <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Volver a solicitudes
          </button>
          <h4 className="fw-bold mb-1">
            <i className={`bi ${status.icon} me-2`} aria-hidden="true"></i>{request.requestNumber}
          </h4>
          <Badge bg={status.bg} style={{ fontSize: 13 }}>{status.label}</Badge>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          {canSubmit && (
            <Button
              onClick={() => handleAction('submit')}
              disabled={actionLoading}
              style={{ background: 'linear-gradient(90deg,#0a2d50,#1565a0)', border: 'none', borderRadius: 8, fontSize: 13 }}
            >
              {actionLoading ? <Spinner size="sm" /> : <><i className="bi bi-send me-1" aria-hidden="true"></i>Enviar al Director Econ?mico</>}
            </Button>
          )}
          {canApprove && (
            <Button
              variant="success"
              onClick={() => handleAction('approve')}
              disabled={actionLoading}
              style={{ borderRadius: 8, fontSize: 13 }}
            >
              {actionLoading ? <Spinner size="sm" /> : <><i className="bi bi-check-lg me-1" aria-hidden="true"></i>Aprobar</>}
            </Button>
          )}
          {canReject && (
            <Button
              variant="danger"
              onClick={() => setShowRejectModal(true)}
              disabled={actionLoading}
              style={{ borderRadius: 8, fontSize: 13 }}
            >
               <i className="bi bi-x-lg me-1" aria-hidden="true"></i>Rechazar
            </Button>
          )}
          {canAssign && (
            <Button
              variant="primary"
              onClick={() => setShowAssignModal(true)}
              disabled={actionLoading}
              style={{ borderRadius: 8, fontSize: 13 }}
            >
               <i className="bi bi-hash me-1" aria-hidden="true"></i>Asignar N?mero
            </Button>
          )}
          {canResubmit && (
            <Button
              variant="warning"
              onClick={() => navigate(`/solicitudes/${id}/editar`)}
              style={{ borderRadius: 8, fontSize: 13 }}
            >
              <i className="bi bi-pencil-square me-1" aria-hidden="true"></i>Corregir y Reenviar
            </Button>
          )}
        </div>
      </div>

      {error && <Alert variant="danger" style={{ fontSize: 13 }}>{error}</Alert>}

      {request.status === 'REJECTED' && request.rejectionReason && (
        <Alert variant="danger" className="mb-4" style={{ borderRadius: 12 }}>
          <i className="bi bi-x-circle me-1" aria-hidden="true"></i><strong>Motivo de rechazo:</strong> {request.rejectionReason}
          {request.rejectionObservations && (
            <p className="mb-0 mt-1" style={{ fontSize: 13 }}>
              <strong>Observaciones:</strong> {request.rejectionObservations}
            </p>
          )}
        </Alert>
      )}

      {request.approvalNumber && (
        <Alert variant="success" className="mb-4" style={{ borderRadius: 12 }}>
          <i className="bi bi-check-circle me-1" aria-hidden="true"></i><strong>N?mero de Aprobaci?n:</strong> {request.approvalNumber}
        </Alert>
      )}

       {request.finalPdfUrl && (
        <Alert variant="info" className="mb-4" style={{ borderRadius: 12 }}>
          <div className="d-flex justify-content-between align-items-center">
            <span><i className="bi bi-file-earmark-pdf me-1" aria-hidden="true"></i><strong>Documento PDF generado</strong></span>
            <a
              href={request.finalPdfUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-sm btn-outline-primary"
              style={{ borderRadius: 6, fontSize: 13 }}
            >
              Descargar PDF
            </a>
          </div>
        </Alert>
      )}

      <Row className="g-4">
        <Col xs={12} md={6}>
          <Card className="border-0 shadow-sm h-100" style={{ borderRadius: 12 }}>
            <Card.Header className="bg-white border-0 pt-4 px-4 pb-0">
              <h6 className="fw-bold mb-0" style={{ color: '#0a2d50' }}><i className="bi bi-info-circle me-2" aria-hidden="true"></i>Informaci?n General</h6>
            </Card.Header>
            <Card.Body className="p-4">
              {[
                { label: 'Entidad',        value: request.entity?.name },
                { label: 'Programa',       value: request.program },
                { label: 'Tipo',           value: request.investmentType },
                { label: 'Destino',        value: request.destination },
                { label: 'Es reposición',  value: request.isReplacement ? 'Sí' : 'No' },
                { label: 'Creado por',     value: `${request.creator?.firstName} ${request.creator?.lastName}` },
                { label: 'Fecha creación', value: new Date(request.createdAt).toLocaleDateString('es-CU') },
              ].map(({ label, value }) => (
                <div key={label} className="d-flex justify-content-between py-2 border-bottom" style={{ fontSize: 13 }}>
                  <span className="text-muted">{label}</span>
                  <span className="fw-semibold text-end" style={{ maxWidth: '60%' }}>{value}</span>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} md={6}>
          <Card className="border-0 shadow-sm h-100" style={{ borderRadius: 12 }}>
            <Card.Header className="bg-white border-0 pt-4 px-4 pb-0">
              <h6 className="fw-bold mb-0" style={{ color: '#0a2d50' }}><i className="bi bi-cash-stack me-2" aria-hidden="true"></i>Datos Financieros</h6>
            </Card.Header>
            <Card.Body className="p-4">
              <div className="text-center mb-4">
                <div style={{ fontSize: 36, fontWeight: 800, color: '#0a2d50' }}>
                  ${request.amount.toLocaleString('es-CU')}
                </div>
                <div className="text-muted" style={{ fontSize: 13 }}>Monto solicitado</div>
              </div>
              {[
                { label: 'Proveedor', value: request.provider },
                { label: 'Descripción', value: request.description },
              ].map(({ label, value }) => (
                <div key={label} className="py-2 border-bottom" style={{ fontSize: 13 }}>
                  <div className="text-muted mb-1">{label}</div>
                  <div className="fw-semibold">{value}</div>
                </div>
              ))}
              {request.providerOfferUrl && (
                <div className="py-2" style={{ fontSize: 13 }}>
                  <div className="text-muted mb-1">Oferta del proveedor</div>
                  <a href={request.providerOfferUrl} target="_blank" rel="noreferrer" style={{ fontSize: 13 }}>
                    Ver documento 
                  </a>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12}>
          <Card className="border-0 shadow-sm" style={{ borderRadius: 12 }}>
            <Card.Header className="bg-white border-0 pt-4 px-4 pb-0">
              <h6 className="fw-bold mb-0" style={{ color: '#0a2d50' }}><i className="bi bi-journal-text me-2" aria-hidden="true"></i>Fundamentaci?n</h6>
            </Card.Header>
            <Card.Body className="p-4">
              <p style={{ fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                {request.justification}
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title style={{ fontSize: 16 }}><i className="bi bi-x-circle me-2" aria-hidden="true"></i>Rechazar Solicitud</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>Motivo de rechazo *</Form.Label>
            <Form.Control
              type="text"
              value={rejectForm.rejectionReason}
              onChange={(e) => setRejectForm((p) => ({ ...p, rejectionReason: e.target.value }))}
              placeholder="Ej: Documentación incompleta"
              style={{ fontSize: 13 }}
            />
          </Form.Group>
          <Form.Group>
            <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>Observaciones *</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              value={rejectForm.rejectionObservations}
              onChange={(e) => setRejectForm((p) => ({ ...p, rejectionObservations: e.target.value }))}
              placeholder="Detalle las correcciones que debe realizar el solicitante..."
              style={{ fontSize: 13 }}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" size="sm" onClick={() => setShowRejectModal(false)}>Cancelar</Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleReject}
            disabled={!rejectForm.rejectionReason || !rejectForm.rejectionObservations || actionLoading}
          >
            {actionLoading ? <Spinner size="sm" /> : 'Confirmar Rechazo'}
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showAssignModal} onHide={() => setShowAssignModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title style={{ fontSize: 16 }}><i className="bi bi-hash me-2" aria-hidden="true"></i>Asignar N?mero de Aprobaci?n</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label className="fw-semibold" style={{ fontSize: 13 }}>Número de aprobación *</Form.Label>
            <Form.Control
              type="text"
              value={approvalNumber}
              onChange={(e) => setApprovalNumber(e.target.value)}
              placeholder="Ej: APR-2025-0001"
              style={{ fontSize: 13 }}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" size="sm" onClick={() => setShowAssignModal(false)}>Cancelar</Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleAssignNumber}
            disabled={!approvalNumber || actionLoading}
          >
            {actionLoading ? <Spinner size="sm" /> : 'Asignar'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
