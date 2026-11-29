import { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useLogin } from '../hooks/useLogin';
import logo from '../assets/CimexSA.jpg';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { handleLogin, error, loading } = useLogin();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;
    handleLogin(username, password);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a2d50 0%, #1565a0 60%, #0d8fa8 100%)',
      display: 'flex',
      alignItems: 'center',
    }}>
      <Container>
        <Row className="justify-content-center align-items-center g-4">

          <Col xs={12} md={5} className="text-white text-center text-md-start d-none d-md-block">
            <img
              src={logo}
              alt="CIMEX Aster S.A."
              style={{ width: 110, borderRadius: '50%', marginBottom: 24, boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}
            />
            <h2 className="fw-bold mb-3" style={{ fontSize: 28 }}>
              Sistema de Gestión<br />de Inversiones
            </h2>
            <p style={{ fontSize: 15, opacity: 0.85, lineHeight: 1.7 }}>
              Plataforma digital para la gestión integral del proceso de
              solicitud y aprobación de inversiones de <strong>CIMEX Aster S.A.</strong>
            </p>
            <hr style={{ borderColor: 'rgba(255,255,255,0.25)', margin: '24px 0' }} />
            <div className="d-flex flex-column gap-2" style={{ fontSize: 14, opacity: 0.8 }}>
            </div>
          </Col>

          <Col xs={12} sm={10} md={5} lg={4}>
            <div className="text-center mb-3 d-md-none">
              <img
                src={logo}
                alt="CIMEX Aster S.A."
                style={{ width: 80, borderRadius: '50%', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}
              />
            </div>

            <Card className="shadow-lg border-0" style={{ borderRadius: 18 }}>
              <Card.Body className="p-4 p-md-5">
                <h5 className="fw-bold mb-1 text-center" style={{ color: '#0a2d50' }}>
                  Iniciar sesión
                </h5>
                <p className="text-muted text-center mb-4" style={{ fontSize: 13 }}>
                  Ingrese sus credenciales corporativas
                </p>

                {error && (
                  <Alert variant="danger" className="py-2" style={{ fontSize: 13 }}>
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold" style={{ fontSize: 13, color: '#444' }}>
                      Usuario
                    </Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Nombre de usuario"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      disabled={loading}
                      autoComplete="username"
                    />
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label className="fw-semibold" style={{ fontSize: 13, color: '#444' }}>
                      Contraseña
                    </Form.Label>
                    <Form.Control
                      type="password"
                      placeholder="Contraseña"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      autoComplete="current-password"
                    />
                  </Form.Group>

                  <Button
                    type="submit"
                    className="w-100 fw-semibold"
                    disabled={loading || !username.trim() || !password.trim()}
                    style={{
                      background: 'linear-gradient(90deg, #0a2d50, #1565a0)',
                      border: 'none',
                      borderRadius: 8,
                      padding: '10px',
                    }}
                  >
                    {loading ? (
                      <><Spinner animation="border" size="sm" className="me-2" />Ingresando...</>
                    ) : 'Ingresar'}
                  </Button>
                </Form>
              </Card.Body>
            </Card>

            <p className="text-center mt-3" style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>
              © 2025 CIMEX Aster S.A. — Todos los derechos reservados
            </p>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
