// Importamos los hooks, el contexto y los servicios de autenticación.
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AuthContext } from "./AuthContext";
import { getProfile, loginUser } from "../services/authService";

// Define la llave del token y el mensaje de fallo al recuperar el perfil.
const TOKEN_KEY = "token";
const RESTORE_ERROR = "No se pudo verificar tu sesión. Revisá la conexión e intentá de nuevo.";

// Administramos los datos del usuario y el estado de su sesión.
export function AuthProvider({ children }) {
  // Guarda el perfil, el token, el estado de carga y los datos del reintento.
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [restoreError, setRestoreError] = useState("");
  const [restoreAttempt, setRestoreAttempt] = useState(0);

  // Elimina el token y limpia los datos de la sesión.
  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Verifica si existe una sesión guardada y restaura el perfil del usuario.
  useEffect(() => {
    let isMounted = true;
    const savedToken = localStorage.getItem(TOKEN_KEY);

    // Termina la verificación si no hay una sesión guardada.
    if (!savedToken) {
      setLoading(false);
      return () => {
        isMounted = false;
      };
    }

    setToken(savedToken);

    // Consulta el perfil con el token que se encontró en el navegador.
    getProfile(savedToken)
      .then((profile) => {
        // Ignora la respuesta si no sigue activo el componente o cambió el token.
        if (!isMounted || localStorage.getItem(TOKEN_KEY) !== savedToken) {
          return;
        }

        // Cierra la sesión si el perfil aparece como inactivo.
        if (profile?.activo === false) {
          clearSession();
          return;
        }

        // Pide reintentar si faltan datos del perfil activo.
        if (profile?.activo !== true || !profile.id || !profile.rol?.nombre) {
          setRestoreError(RESTORE_ERROR);
          return;
        }

        setUser(profile);
      })

      .catch((error) => {
        if (!isMounted) {
          return;
        }

        // Cierra la sesión ante hay un error 401 y permite reintentar si falló por otra causa.
        if (error.status === 401) {
          clearSession();
        } else if (localStorage.getItem(TOKEN_KEY) === savedToken) {
          setRestoreError(RESTORE_ERROR);
        }
      })


      //Lo utilizamos para indicar que la verificación terminó.
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [clearSession, restoreAttempt]);

  // Permite volver a intentar recuperar el perfil si falla la verificación.
  const retryProfile = useCallback(() => {
    setRestoreError("");
    setLoading(true);
    setRestoreAttempt(restoreAttempt + 1);
  }, [restoreAttempt]);

  // Detecta cuando la sesión expira y cierra la sesión del usuario.
  useEffect(() => {
    // Limpia la sesión al recibir el aviso del API.
    function handleExpiredSession() {
      clearSession();
    }

    window.addEventListener(
      "beautystudio:sesion-expirada",
      handleExpiredSession
    );

    // Deja de escuchar el aviso al desmontar el proveedor.
    return () => {
      window.removeEventListener(
        "beautystudio:sesion-expirada",
        handleExpiredSession
      );
    };
  }, [clearSession]);

  // Inicia sesión, guarda el token y obtiene los datos del usuario.
  const login = useCallback(async (credentials) => {
    const newToken = await loginUser(credentials);

    // Guarda el token nuevo en el navegador y en el estado.
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);

    // Obtiene el perfil y comprueba que la cuenta esté activa.
    try {
      const profile = await getProfile(newToken);

      if (!profile?.activo) {
        throw new Error("Tu cuenta se encuentra inactiva.");
      }

      setUser(profile);
      return profile;
      
    // Limpia la sesión y pasa el error al formulario de inicio de sesión.
    } catch (error) {
      clearSession();
      throw error;
    }
  }, [clearSession]);

  // Cierra la sesión utilizando la función clearSession.
  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  // Comprueba si el usuario tiene alguno de los roles permitidos.
  const hasRole = useCallback((allowedRoles) => {
    // Acepta un solo rol o una lista de roles.
    const roles = Array.isArray(allowedRoles)
      ? allowedRoles
      : [allowedRoles];

    return Boolean(
      user?.rol?.nombre && roles.includes(user.rol.nombre)
    );
  }, [user]);

  // Consulta nuevamente el perfil y actualiza sus datos.
  const updateProfile = useCallback(async () => {
    if (!token) {
      throw new Error("Iniciá sesión para consultar tu perfil.");
    }

    const profile = await getProfile(token);
    setUser(profile);
    return profile;
  }, [token]);

  // Comprueba si existe una sesión activa y facilita el inicio de sesión.
  const isAuthenticated = Boolean(token && user);
  // Adapta el correo y la contraseña al formato que recibe login.
  const ingresar = useCallback(
    (correo, password) => login({ correo, password }),
    [login]
  );

  // Vuelve a armar el valor del contexto cuando cambian los datos que usa.
  // Prepara los datos y funciones que se compartirán mediante AuthContext.
  const value = useMemo(() => ({
    user,
    token,
    loading,
    restoreError,
    retryProfile,
    isAuthenticated,
    login,
    logout,
    clearSession,
    hasRole,
    updateProfile,

    // Comparte también los nombres en español que usan otras pantallas.
    usuario: user,
    cargando: loading,
    ingresar,
    salir: logout,
    actualizarPerfil: updateProfile,
  }), [
    user,
    token,
    loading,
    restoreError,
    retryProfile,
    isAuthenticated,
    login,
    logout,
    clearSession,
    hasRole,
    updateProfile,
    ingresar,
  ]);

  // Comparte la información de autenticación con los componentes de la aplicación.
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
