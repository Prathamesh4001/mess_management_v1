// models/auth_user.js
module.exports = (sequelize, DataTypes) => {
  const AuthUser = sequelize.define('AuthUser', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: { isEmail: true }
    },
    password_hash: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('user', 'owner', 'admin'),
      allowNull: false,
      defaultValue: 'user'
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'auth_users',
    timestamps: false,
    underscored: true
  });

  AuthUser.associate = function (models) {
    AuthUser.hasMany(models.RefreshToken, {
      foreignKey: 'auth_user_id',
      as: 'refreshTokens'
    });
  };

  return AuthUser;
};
