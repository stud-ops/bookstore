const { DataTypes, Model } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize) => {
  class User extends Model {
    async checkPassword(password) { return bcrypt.compare(password, this.passwordHash); }
    get isAdmin() { return this.role === 'admin'; }
  }
  User.init({
    username: { type: DataTypes.STRING, allowNull: false, unique: true },
    email: { type: DataTypes.STRING, allowNull: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM('user', 'admin'), allowNull: false, defaultValue: 'user' },
  }, { sequelize, modelName: 'User', tableName: 'users' });

  User.register = async function (username, email, password, role = 'user') {
    const passwordHash = await bcrypt.hash(password, 10);
    return User.create({ username, email, passwordHash, role });
  };
  return User;
};
