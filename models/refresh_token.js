// models/refresh_token.js
module.exports = (sequelize, DataTypes) => {
  const RefreshToken = sequelize.define('RefreshToken', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    auth_user_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    token_hash: {
      type: DataTypes.STRING(128), // SHA-256 hex string length
      allowNull: false,
      unique: true
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false
    },
    revoked: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    created_by_ip: {
      type: DataTypes.STRING(100)
    },
    last_used_at: {
      type: DataTypes.DATE
    },
    last_used_ip: {
      type: DataTypes.STRING(100)
    },
    device_info: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'refresh_tokens',
    timestamps: false,
    underscored: true
  });

  RefreshToken.associate = function (models) {
    RefreshToken.belongsTo(models.AuthUser, {
      foreignKey: 'auth_user_id',
      as: 'authUser'
    });
  };

  return RefreshToken;
};
