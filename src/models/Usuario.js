const { DataTypes, Model } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../database/connection');

class Usuario extends Model {
  // Método para verificar senha
  async verificarSenha(senha) {
    console.log("Verificando senha:");
    console.log("Senha fornecida:", senha);
    console.log("Hash armazenado:", this.senha);
    
    // Verificar se a senha e o hash são válidos
    if (!senha) {
      console.log("ERRO: Senha fornecida é vazia ou nula");
      return false;
    }
    
    if (!this.senha) {
      console.log("ERRO: Hash armazenado é vazio ou nulo");
      return false;
    }
    
    try {
      const resultado = await bcrypt.compare(senha, this.senha);
      console.log("Resultado da comparação:", resultado ? "SENHA CORRETA" : "SENHA INCORRETA");
      return resultado;
    } catch (error) {
      console.error("Erro ao comparar senha:", error);
      return false;
    }
  }

  // Método para verificar se é administrador
  isAdmin() {
    return this.cargo === 'administrador';
  }
}

Usuario.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: {
        msg: 'Por favor, informe um email válido'
      }
    }
  },
  senha: {
    type: DataTypes.STRING,
    allowNull: false
  },
  cargo: {
    type: DataTypes.ENUM('comum', 'administrador'),
    defaultValue: 'comum'
  },
  ativo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  sequelize,
  modelName: 'usuario',
  tableName: 'usuarios',
  hooks: {
    // Hook para hash da senha antes de salvar
    beforeSave: async (usuario) => {
      if (usuario.changed('senha')) {
        const salt = await bcrypt.genSalt(10);
        usuario.senha = await bcrypt.hash(usuario.senha, salt);
      }
    }
  }
});

module.exports = Usuario;