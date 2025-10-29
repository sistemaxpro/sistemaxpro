import { useNavigate } from 'react-router-dom';
import ListaUsuarios from '../../components/ListaUsuarios';
import UserForm from './UserForm';

export default function UserManagement() {
  const navigate = useNavigate();
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Gestión de Usuarios</h1>
      <button
        className="mb-4 px-4 py-2 bg-blue-600 text-white rounded"
        onClick={() => navigate('/main-launchpad')}
      >
        Volver al Launchpad
      </button>
      <UserForm />
      <ListaUsuarios />
      {/* Aquí puedes agregar botones para editar y eliminar usuarios */}
    </div>
  );
}
