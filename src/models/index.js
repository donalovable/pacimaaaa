const Usuario = require('./Usuario');
const Pescador = require('./Pescador');
const Pagamento = require('./Pagamento');

// Definir as associações entre os modelos

// Um pagamento pertence a um pescador
Pagamento.belongsTo(Pescador, {
  foreignKey: 'pescador_id',
  as: 'pescador'
});

// Um pescador pode ter muitos pagamentos
Pescador.hasMany(Pagamento, {
  foreignKey: 'pescador_id',
  as: 'pagamentos'
});

// Um pagamento pertence a um usuário
Pagamento.belongsTo(Usuario, {
  foreignKey: 'usuario_id',
  as: 'usuario'
});

// Um usuário pode ter muitos pagamentos
Usuario.hasMany(Pagamento, {
  foreignKey: 'usuario_id',
  as: 'pagamentos'
});

module.exports = {
  Usuario,
  Pescador,
  Pagamento
};