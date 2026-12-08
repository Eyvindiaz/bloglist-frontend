import PropTypes from 'prop-types'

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

LoginForm.propTypes = {
  username: PropTypes.string.isRequired,
  password: PropTypes.string.isRequired,
  onUsernameChange: PropTypes.func.isRequired,
  onPasswordChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
}

export default LoginForm
