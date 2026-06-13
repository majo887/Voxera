import { FaUserCircle } from "react-icons/fa";

export default function UsersPanel({ users }) {
  return (
    <div className="users-panel">
      <div className="users-header">EN LÍNEA — {users.length}</div>
      {users.map((user, index) => (
        <div key={index} className="user-item">
          <div className="user-avatar">
            <FaUserCircle />
          </div>
          <span>{user}</span>
          <span className="online-badge"></span>
        </div>
      ))}
    </div>
  );
}
