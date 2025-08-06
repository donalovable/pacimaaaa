/**
 * Middleware de autenticação para controlar o acesso às rotas
 */

module.exports = {
  /**
   * Verifica se o usuário está autenticado
   * Se não estiver, redireciona para a página de login
   */
  verificarAutenticacao: (req, res, next) => {
    if (req.session.user) {
      // Usuário está autenticado, continua para a próxima função
      return next();
    }
    
    // Usuário não está autenticado, redireciona para o login
    req.flash('error_msg', 'Você precisa estar logado para acessar esta página');
    return res.redirect('/');
  },
  
  /**
   * Verifica se o usuário NÃO está autenticado
   * Se estiver, redireciona para o dashboard
   * Útil para páginas de login e registro
   */
  verificarNaoAutenticado: (req, res, next) => {
    if (!req.session.user) {
      // Usuário não está autenticado, continua para a próxima função
      return next();
    }
    
    // Usuário já está autenticado, redireciona para o dashboard
    return res.redirect('/dashboard');
  },
  
  /**
   * Verifica se o usuário é administrador
   * Se não for, redireciona para o dashboard
   */
  verificarAdmin: (req, res, next) => {
    if (req.session.user && req.session.user.admin === true) {
      // Usuário é administrador, continua para a próxima função
      return next();
    }
    
    // Usuário não é administrador, redireciona para o dashboard
    req.flash('error_msg', 'Acesso restrito. Você não tem permissão para acessar esta página');
    return res.redirect('/dashboard');
  },
  
  /**
   * Middleware para disponibilizar informações do usuário em todas as views
   */
  setUserLocals: (req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
  }
};