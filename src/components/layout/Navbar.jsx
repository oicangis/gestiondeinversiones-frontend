import { Navbar as BsNavbar, Nav, Container, Button, Dropdown } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/CimexSA.jpg';

export default function Navbar() {
  const { user, logout, isApprover, isSolicitante } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };
  const isActive = (path) => location.pathname === path;

  const navLinkStyle = (path) => ({
    fontSize: 14,
    fontWeight: isActive(path) ? 600 : 400,
    color: isActive(path) ? 'white' : 'rgba(255,255,255,0.75)',
    cursor: 'pointer',
    padding: '8px 14px',
    borderRadius: 6,
    background: isActive(path) ? 'rgba(255,255,255,0.15)' : 'transparent',
    transition: 'all 0.15s',
    textDecoration: 'none',
    display: 'inline-block',
  });

  return (
    <BsNavbar
      expand="lg"
      style={{ background: 'linear-gradient(90deg, #0a2d50 0%, #1565a0 100%)', padding: '8px 0' }}
      variant="dark"
      className="shadow"
    >
      <Container fluid className="px-4">
        <BsNavbar.Brand
          onClick={() => navigate('/dashboard')}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
        >
          <img
            src={logo}
            alt="CIMEX"
            style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.4)' }}
          />
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1 }}>CIMEX Aster S.A.</div>
            <div style={{ fontSize: 10, opacity: 0.7, lineHeight: 1.2 }}>Gestión de Inversiones</div>
          </div>
        </BsNavbar.Brand>

        <BsNavbar.Toggle aria-controls="main-nav" />

        <BsNavbar.Collapse id="main-nav">
          <Nav className="me-auto ms-3 gap-1">
            <span style={navLinkStyle('/dashboard')} onClick={() => navigate('/dashboard')}>
              <i className="bi bi-house-door me-1" aria-hidden="true"></i>Inicio
            </span>

            <span style={navLinkStyle('/solicitudes')} onClick={() => navigate('/solicitudes')}>
              <i className="bi bi-file-earmark-text me-1" aria-hidden="true"></i>Solicitudes
            </span>

            {isSolicitante() && (
              <span style={navLinkStyle('/solicitudes/nueva')} onClick={() => navigate('/solicitudes/nueva')}>
                <i className="bi bi-plus-circle me-1" aria-hidden="true"></i>Nueva Solicitud
              </span>
            )}

            {isApprover() && (
              <span style={navLinkStyle('/solicitudes/pendientes')} onClick={() => navigate('/solicitudes/pendientes')}>
                <i className="bi bi-clock-history me-1" aria-hidden="true"></i>Pendientes
              </span>
            )}
          </Nav>

          <Dropdown align="end">
            <Dropdown.Toggle
              variant="outline-light"
              size="sm"
              style={{ borderRadius: 8, fontSize: 13, border: '1px solid rgba(255,255,255,0.4)' }}
            >
              <i className="bi bi-person-circle me-1" aria-hidden="true"></i>{user?.firstName} {user?.lastName}
            </Dropdown.Toggle>
            <Dropdown.Menu style={{ borderRadius: 10, boxShadow: '0 4px 20px rgba(0,0,0,0.15)', minWidth: 200 }}>
              <Dropdown.Header style={{ fontSize: 12 }}>
                {user?.email || user?.username}
              </Dropdown.Header>
              <Dropdown.Divider />
              <Dropdown.Item onClick={handleLogout} style={{ fontSize: 13, color: '#e74c3c' }}>
                <i className="bi bi-box-arrow-right me-2" aria-hidden="true"></i>Cerrar sesión
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}
