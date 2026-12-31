import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { courseService } from '../api/courseService';

export default function AdminPage() {
  const [users, setUsers] = useState([]);

  const loadUsers = () => courseService.getUsers().then(setUsers);
  useEffect(() => {
    loadUsers();
  }, []);

  const changeRole = async (id, role) => {
    await courseService.updateUserRole(id, role);
    loadUsers();
  };

  const removeUser = async (id) => {
    await courseService.deleteUser(id);
    loadUsers();
  };

  return (
    <div className="page">
      <h1>Administration — Utilisateurs & Rôles</h1>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.nom}</td>
                <td>{u.email}</td>
                <td>
                  <select value={u.role} onChange={(e) => changeRole(u.id, e.target.value)}>
                    <option value="APPRENANT">APPRENANT</option>
                    <option value="FORMATEUR">FORMATEUR</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
                <td>
                  <button className="btn btn-outline" onClick={() => removeUser(u.id)}>
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}