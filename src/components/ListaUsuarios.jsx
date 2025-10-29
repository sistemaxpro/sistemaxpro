import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

function ListaUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState('');
  const [editId, setEditId] = useState(null);
  const [editEmail, setEditEmail] = useState('');
  const [editName, setEditName] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchUsuarios = async () => {
    const { data, error } = await supabase.from('user_profiles').select('*');
    if (error) {
      setError(error.message);
    } else {
      setUsuarios(data);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este usuario?')) return;
    setLoading(true);
    setSuccessMsg('');
    const { error } = await supabase.from('user_profiles').delete().eq('id', id);
    if (error) {
      setError(error.message);
    } else {
      setError('');
      setSuccessMsg('Usuario eliminado correctamente');
      fetchUsuarios();
      setTimeout(() => setSuccessMsg(''), 2000);
    }
    setLoading(false);
  };

  const handleEdit = (user) => {
    setEditId(user.id);
    setEditEmail(user.email || '');
    setEditName(user.full_name || '');
  };

  const validateEmail = (email) => {
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  };

  const handleEditSave = async () => {
    setLoading(true);
    setSuccessMsg('');
    if (!validateEmail(editEmail)) {
      setError('Email inválido');
      setLoading(false);
      return;
    }
    const { error } = await supabase
      .from('user_profiles')
      .update({ email: editEmail, full_name: editName })
      .eq('id', editId);
    if (error) {
      setError(error.message);
    } else {
      setError('');
      setSuccessMsg('Usuario actualizado correctamente');
      setEditId(null);
      fetchUsuarios();
      setTimeout(() => setSuccessMsg(''), 2000);
    }
    setLoading(false);
  };

  const handleEditCancel = () => {
    setEditId(null);
    setEditEmail('');
    setEditName('');
  };

  return (
    <div>
      <h2>Lista de Usuarios</h2>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {successMsg && <div style={{ color: 'green', marginBottom: 8 }}>{successMsg}</div>}
      <ul>
        {usuarios.map((u) => (
          <li key={u.id} style={{ marginBottom: 8 }}>
            {editId === u.id ? (
              <>
                <input
                  type="text"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="Email"
                  style={{ marginRight: 8 }}
                />
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Nombre"
                  style={{ marginRight: 8 }}
                />
                <button onClick={handleEditSave} disabled={loading} style={{ marginRight: 4 }}>
                  Guardar
                </button>
                <button onClick={handleEditCancel} disabled={loading}>
                  Cancelar
                </button>
              </>
            ) : (
              <>
                {u.email || u.full_name || u.id}
                {u.full_name && ` (${u.full_name})`}
                <button onClick={() => handleEdit(u)} style={{ marginLeft: 12, marginRight: 4 }}>
                  Editar
                </button>
                <button onClick={() => handleDelete(u.id)} disabled={loading}>
                  Eliminar
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ListaUsuarios;
