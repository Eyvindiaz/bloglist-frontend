const LoginForm = ({ username, password, onUsernameChange, onPasswordChange, onSubmit }) => (
  <form onSubmit={onSubmit}>
    <div>
      <label>
        username
        <input type="text" value={username} name="Username" onChange={onUsernameChange} />
      </label>
    </div>
    <div>
      <label>
        password
        <input type="password" value={password} name="Password" onChange={onPasswordChange} />
      </label>
    </div>
    <button type="submit">login</button>
  </form>
)

export default LoginForm
