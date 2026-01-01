const bcrypt = require('bcrypt');
const { AuthUser, RefreshToken } = require('../models');
const { genRefreshToken, hashToken, signAccessToken, REFRESH_EXPIRES_MS } = require('../utils/tokens');

const SALT_ROUNDS = 12;
async function register(req, res) {
    try {
        const { email, password, role, name } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }
        const exist = await AuthUser.findOne({ where: { email } });
        if (exist) {
            return res.status(409).json({ message: 'Email already in use' });
        }
        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
         let safeRole = 'user'; // default role
    if (role && ['user', 'owner', 'admin'].includes(role)) {
      // only assign if role is valid, but prevent auto-admin signups
      safeRole = (role === 'admin' || role === 'owner') ? 'user' : role;
    }
        const user = await AuthUser.create({email,
      password_hash: passwordHash,  
      role: safeRole, });
        res.status(201).json({ message: 'User registered successfully', id: user.id });
    }
    catch (error) { 
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
}
// async function login(req, res) {

//     const { email, password,} = req.body;
//     if (!email || !password) {
//         return res.status(400).json({ message: 'Email and password are required' });
//     }
//     const user = await AuthUser.findOne({ where: { email } })
//     if (!user) {
//         return res.status(401).json({ message: 'Invalid credentials' });
//     }
//     const ok = await bcrypt.compare(password, user.passwordHash);
//     if (!ok) {
//         return res.status(401).json({ message: 'Invalid credentials' });
//     }
//     const accessToken = signAccessToken({ sub: user.id, role: user.role });
//     const refreshToken = genRefreshToken();
//     const tokenHash = hashToken(refreshToken);
//     await RefreshToken.create({
//         auth_user_id: user.id,
//         token_hash: tokenHash,
//         expires_at: new Date(Date.now() + REFRESH_EXPIRES_MS),
//         created_by_ip: req.ip,
//         device_info: req.get('User-Agent') || null
//     });


//     res.status(200).json({ accessToken, refreshToken });
// }



async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await AuthUser.findOne({ where: { email } });
    if (!user) {
      // avoid revealing whether email exists
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // make sure you're using the DB field name exactly as defined in the model
    const hash = user.password_hash;
    if (!hash) {
      console.error('Login error: user record missing password_hash', user.id);
      return res.status(500).json({ message: 'Internal server error' });
    }

    // bcrypt.compare expects (plaintext, hashed)
    const match = await bcrypt.compare(password, hash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // success -> create tokens, return user info, etc.
    // const accessToken = signAccessToken({ sub: user.id, role: user.role });
    return res.json({ message: 'Logged in', id: user.id /*, accessToken */ });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}



async function refresh(req, res) {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        return res.status(400).json({ message: 'Refresh token is required' });
    }
    const tokenHash = hashToken(refreshToken);
    const tokenrow = await RefreshToken.findOne({ where: { token_hash: tokenHash } });
    if (!tokenrow || tokenrow.revoked_at || tokenrow.expires_at < new Date()) {
        return res.status(401).json({ message: 'Invalid refresh token' });
    }
    await tokenRow.update({ revoked: true, last_used_at: new Date(), last_used_ip: req.ip });
    const newRefreshToken = genRefreshToken();
    const newHash = hashToken(newRefreshToken);
    await RefreshToken.create({
        auth_user_id: tokenRow.auth_user_id,
        token_hash: newHash,
        expires_at: new Date(Date.now() + REFRESH_EXPIRES_MS),
        created_by_ip: req.ip,
        device_info: req.get('User-Agent') || null
    });
      const user = await AuthUser.findByPk(tokenRow.auth_user_id);
    const newAccessToken = signAccessToken({ sub: user.id, role: user.role });
      res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
}
async function logout(req, res) {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        return res.status(400).json({ message: 'Refresh token is required' });
    }
    const tokenHash = hashToken(refreshToken);
    await RefreshToken.update({revoked:true},{where:{token_hash:tokenHash}});
    res.status(200).json({ message: 'Logged out successfully' });

}
async function me(req, res) {
  // req.user set by middleware
  const user = await AuthUser.findByPk(req.user.sub, { attributes: ['id', 'email', 'role', 'is_verified'] });
  res.json(user);
}
module.exports = { register, login, refresh, logout, me };
