import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { PermisosProvider } from "../features/identidad-acceso/acceso/context/PermisosContext";
import { useTheme } from "../shared/hooks/useTheme";
import PrivateRoute from "../features/identidad-acceso/acceso/components/PrivateRoute";
import ToastNotificaciones from "../shared/components/ToastNotificaciones";
import MaintenanceWatcher from "./components/MaintenanceWatcher";
import SystemAnnouncementModal from "../shared/components/SystemAnnouncementModal";

// Páginas
import Login from "../features/identidad-acceso/acceso/pages/Login";
import Mantenimiento from "../features/comunicacion/mantenimiento/pages/Mantenimiento";
import MainMenu from "./pages/MainMenu";
import CotizacionesCrear from "../features/comercial/cotizaciones/pages/CotizacionesCrear";
import CotizacionesVer from "../features/comercial/cotizaciones/pages/CotizacionesVer";
import VistaKanban from "../features/produccion/ordenes-trabajo/pages/VistaKanban";
import GestionCalidadKanban from "../features/produccion/ordenes-trabajo/pages/GestionCalidadKanban";
import CotizadorDigital from "../features/produccion/ordenes-trabajo/pages/CotizadorDigital";
import ProductosTerminados from "../features/produccion/ordenes-trabajo/pages/ProductosTerminados";
import ProductosEntregados from "../features/produccion/ordenes-trabajo/pages/ProductosEntregados";
import OrdendeTrabajo from "../features/produccion/ordenes-trabajo/pages/OrdendeTrabajo";
import OrdenesVer from "../features/produccion/ordenes-trabajo/pages/OrdenesVer";
import ListaPedidos from "../features/produccion/pedidos/pages/ListaPedidos";
import Certificados from "../features/produccion/certificados/pages/Certificados";
import CertificadoForm from "../features/produccion/certificados/pages/CertificadoForm";
import Inventario from "../features/produccion/inventario/pages/Inventario";
import PageNotFound from "./pages/PageNotFound";
import GestionUsuarios from "../features/identidad-acceso/usuarios/pages/GestionUsuarios";
import GestionRoles from "../features/identidad-acceso/acceso/pages/GestionRoles";
import GestionAreas from "../features/organizacion/areas/pages/GestionAreas";
import CatalogoProcesos from "../features/produccion/costos-digitales/pages/CatalogoProcesos";
import ParametrosCostos from "../features/produccion/costos-digitales/pages/ParametrosCostos";
import TiposTrabajo from "../features/produccion/costos-digitales/pages/TiposTrabajo";
import ReportesTrabajoDiario from "../features/produccion/ordenes-trabajo/pages/ReportesTrabajoDiario";
import SeguimientoOrden from "../features/produccion/ordenes-trabajo/pages/SeguimientoOrden";
import Administracion from "../features/identidad-acceso/acceso/pages/Administracion";
import MainLayout from "./layouts/MainLayout";
import ClientesVer from "../features/comercial/clientes/pages/ClientesVer";
import ClientesCrear from "../features/comercial/clientes/pages/ClientesCrear";
import CotizacionItems from "../features/comercial/cotizaciones/pages/CotizacionItems";
import RegistroOperario from "../features/produccion/registros-operario/pages/RegistroOperario";
import PlegadorasApp from "../features/produccion/plegadoras/PlegadorasApp";
import TroqueladosApp from "../features/produccion/troquelados/TroqueladosApp";

function App() {
  // Inicializar el tema desde localStorage
  useTheme();

  return (
    <PermisosProvider>
      <Router>
        <ToastContainer position="top-right" autoClose={3000} />
        <ToastNotificaciones />
        <SystemAnnouncementModal />
        <MaintenanceWatcher />
        <Routes>
          <Route path="/mantenimiento" element={<Mantenimiento />} />

          {/* Ruta Login */}
          <Route path="/" element={<Login />} />

          {/* Rutas del sistema con MainLayout global */}
          <Route element={<MainLayout />}>
            <Route path="/welcome" element={<MainMenu />} />

            {/* Clientes: admin y ejecutivo */}
            <Route path="/clientes" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo']}>
                <ClientesVer />
              </PrivateRoute>
            } />
            <Route path="/clientes/ver" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo']}>
                <ClientesVer />
              </PrivateRoute>
            } />
            <Route path="/clientes/crear" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo']}>
                <ClientesCrear />
              </PrivateRoute>
            } />
            <Route path="/clientes/editar/:id" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo']}>
                <ClientesCrear />
              </PrivateRoute>
            } />

            {/* Cotizaciones: admin y ejecutivo */}
            <Route path="/cotizaciones" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo']}>
                <CotizacionesVer />
              </PrivateRoute>
            } />
            <Route path="/cotizaciones/crear" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo']}>
                <CotizacionesCrear />
              </PrivateRoute>
            } />
            <Route path="/cotizaciones/crear/:id" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo']}>
                <CotizacionesCrear />
              </PrivateRoute>
            } />
            <Route path="/cotizaciones/ver" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo']}>
                <CotizacionesVer />
              </PrivateRoute>
            } />
            <Route path="/cotizaciones/items-prototipo" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo']}>
                <CotizacionItems />
              </PrivateRoute>
            } />

            {/* Producción y órdenes de trabajo: admin, ejecutivo, impresion */}
            <Route path="/produccion" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <VistaKanban />
              </PrivateRoute>
            } />
            <Route path="/produccion/kanban" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <VistaKanban />
              </PrivateRoute>
            } />
            <Route path="/produccion/control-calidad" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <GestionCalidadKanban />
              </PrivateRoute>
            } />
            <Route path="/produccion/cotizaciones" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <CotizadorDigital />
              </PrivateRoute>
            } />
            <Route path="/cotizaciones/cotizador" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <CotizadorDigital />
              </PrivateRoute>
            } />
            <Route path="/produccion/seguimiento/:id" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <SeguimientoOrden />
              </PrivateRoute>
            } />
            <Route path="/registros/operario" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <RegistroOperario />
              </PrivateRoute>
            } />
            <Route path="/produccion/plegadoras" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion', 'operador']}>
                <PlegadorasApp />
              </PrivateRoute>
            } />
            <Route path="/produccion/troquelados" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion', 'operador']}>
                <TroqueladosApp />
              </PrivateRoute>
            } />

            <Route path="/productosTerminados" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <ProductosTerminados />
              </PrivateRoute>
            } />
            <Route path="/productosEntregados" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <ProductosEntregados />
              </PrivateRoute>
            } />

            {/* Órdenes de trabajo */}
            <Route path="/ordendeTrabajo" element={<Navigate to="/ordendeTrabajo/ver" replace />} />
            <Route path="/OrdendeTrabajo" element={<Navigate to="/ordendeTrabajo/ver" replace />} />
            <Route path="/ordendeTrabajo/crear/:cotizacionId" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <OrdendeTrabajo />
              </PrivateRoute>
            } />
            <Route path="/ordendeTrabajo/crear" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <OrdendeTrabajo />
              </PrivateRoute>
            } />
            <Route path="/ordendeTrabajo/editar/:ordenId" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <OrdendeTrabajo />
              </PrivateRoute>
            } />
            <Route path="/ordendeTrabajo/ver" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <OrdenesVer />
              </PrivateRoute>
            } />

            {/* Pedidos */}
            <Route path="/pedidos/lista" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion', 'operador']}>
                <ListaPedidos />
              </PrivateRoute>
            } />

            {/* Certificados de Calidad */}
            <Route path="/certificados" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <Certificados />
              </PrivateRoute>
            } />
            <Route path="/certificados/crear" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <CertificadoForm />
              </PrivateRoute>
            } />
            <Route path="/certificados/editar/:id" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <CertificadoForm />
              </PrivateRoute>
            } />
            <Route path="/certificados/ver/:id" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <CertificadoForm />
              </PrivateRoute>
            } />

            {/* Inventario: todos los roles */}
            <Route path="/inventario" element={<Inventario />} />

            {/* Reportes de trabajo diario */}
            <Route path="/reportesTrabajoDiario" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <ReportesTrabajoDiario modo="visualizacion" />
              </PrivateRoute>
            } />
            <Route path="/reportesTrabajoDiario/ingresar" element={
              <PrivateRoute allowedRoles={['admin', 'ejecutivo', 'impresion']}>
                <ReportesTrabajoDiario modo="completo" />
              </PrivateRoute>
            } />

            {/* Administración */}
            <Route path="/admin/usuarios" element={
              <PrivateRoute requiredModule="usuarios">
                <GestionUsuarios />
              </PrivateRoute>
            } />
            <Route path="/admin/roles" element={
              <PrivateRoute requiredModule="roles">
                <GestionRoles />
              </PrivateRoute>
            } />
            <Route path="/admin/areas" element={
              <PrivateRoute requiredModule="areas">
                <GestionAreas />
              </PrivateRoute>
            } />
            <Route path="/admin/catalogo-procesos" element={
              <PrivateRoute requiredModule="catalogo-procesos">
                <CatalogoProcesos />
              </PrivateRoute>
            } />
            <Route path="/admin/parametros-costos" element={
              <PrivateRoute requiredModule="parametros-costos">
                <ParametrosCostos />
              </PrivateRoute>
            } />
            <Route path="/admin/tipos-trabajo" element={
              <PrivateRoute requiredModule="tipos-trabajo">
                <TiposTrabajo />
              </PrivateRoute>
            } />
            <Route path="/administracion" element={
              <PrivateRoute requireAnyAdminModule={true}>
                <Administracion />
              </PrivateRoute>
            } />

            {/* Sin permisos */}
            <Route path="/no-autorizado" element={
              <div className="text-center text-2xl mt-20">No tienes permisos para acceder a esta página.</div>
            } />

            {/* 404 - debe ir al final */}
            <Route path="*" element={<PageNotFound />} />
          </Route>
        </Routes>
      </Router>
    </PermisosProvider>
  );
}

export default App;
