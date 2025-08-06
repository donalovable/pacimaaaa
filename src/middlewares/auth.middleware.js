/**
 * Middleware para verificar se o usuário está autenticado
 */
const verificarAutenticacao = (req, res, next) => {
  if (req.session.user) {
    return next();
  }
  
  req.flash('error_msg', 'Você precisa estar logado para acessar esta página');
  return res.redirect('/');
};

/**
 * Middleware para verificar se o usuário é administrador
 */
const verificarAdmin = (req, res, next) => {
  if (req.session.user && req.session.user.cargo === 'administrador') {
    return next();
  }
  
  req.flash('error_msg', 'Acesso restrito a administradores');
  return res.redirect('/dashboard');
};

/**
 * Middleware para verificar se o usuário já está logado
 * Redireciona para o dashboard se estiver
 */
const verificarNaoAutenticado = (req, res, next) => {
  if (!req.session.user) {
    return next();
  }
  
  return res.redirect('/dashboard');
};

module.exports = {
  verificarAutenticacao,
  verificarAdmin,
  verificarNaoAutenticado
};