/*
 * MercadoLocal DEMO — Almacenamiento local
 * Reemplaza a Firebase (Firestore + Auth). Todo se guarda en el navegador
 * de la computadora o del celular donde se usa (localStorage). No usa internet.
 *
 * Es un script clásico (no módulo) para que funcione abriendo los archivos
 * con doble clic (file://), donde los navegadores bloquean importar módulos.
 */
(function () {
  'use strict';

  var PREFIX = 'mld_';            // mld = MercadoLocal Demo
  var SESSION_KEY = PREFIX + 'session';
  var SEED_KEY = PREFIX + 'seeded';

  // Usuario de la demo (reemplaza a Firebase Auth)
  var DEMO_USER = { email: 'demo@mercadolocal.com', password: 'demo1234' };

  var listeners = {};
  var storageOk = true;

  function key(col) { return PREFIX + 'col_' + col; }

  function readCol(col) {
    try {
      var raw = localStorage.getItem(key(col));
      var obj = raw ? JSON.parse(raw) : {};
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) { return {}; }
  }

  function writeCol(col, obj) {
    try {
      localStorage.setItem(key(col), JSON.stringify(obj));
    } catch (e) {
      var err = new Error('No se pudo guardar en el almacenamiento local');
      err.code = 'storage-failed';
      throw err;
    }
    emit(col);
  }

  function toList(obj) {
    return Object.keys(obj).map(function (id) {
      var d = obj[id] || {};
      var out = { id: id };
      for (var k in d) if (Object.prototype.hasOwnProperty.call(d, k)) out[k] = d[k];
      return out;
    });
  }

  function emit(col) {
    (listeners[col] || []).slice().forEach(function (fn) {
      try { fn(); } catch (e) { console.error(e); }
    });
  }

  // Cambios hechos en otra pestaña/ventana (ej: panel y vitrina abiertos a la vez)
  window.addEventListener('storage', function (e) {
    if (!e.key) { Object.keys(listeners).forEach(emit); return; }
    if (e.key.indexOf(PREFIX + 'col_') === 0) emit(e.key.slice((PREFIX + 'col_').length));
  });

  try {
    var t = PREFIX + 'test';
    localStorage.setItem(t, '1');
    localStorage.removeItem(t);
  } catch (e) { storageOk = false; }

  var LocalDB = {
    available: function () { return storageOk; },

    list: function (col) { return toList(readCol(col)); },

    get: function (col, id) {
      var obj = readCol(col);
      return Object.prototype.hasOwnProperty.call(obj, id) ? obj[id] : null;
    },

    // Reemplaza el documento completo (igual que setDoc de Firestore)
    set: function (col, id, data) {
      var obj = readCol(col);
      obj[id] = JSON.parse(JSON.stringify(data));
      writeCol(col, obj);
      return Promise.resolve();
    },

    remove: function (col, id) {
      var obj = readCol(col);
      delete obj[id];
      writeCol(col, obj);
      return Promise.resolve();
    },

    clear: function (col) { writeCol(col, {}); return Promise.resolve(); },

    // Equivalente a onSnapshot: avisa ahora y cada vez que cambia la colección
    subscribe: function (col, fn) {
      if (!listeners[col]) listeners[col] = [];
      var cb = function () { fn(LocalDB.list(col)); };
      listeners[col].push(cb);
      setTimeout(cb, 0);
      return function () {
        listeners[col] = (listeners[col] || []).filter(function (x) { return x !== cb; });
      };
    },

    // ── Copia de seguridad ──
    exportAll: function () {
      return {
        app: 'MercadoLocal-Demo',
        version: 1,
        date: new Date().toISOString(),
        stores: readCol('stores'),
        products: readCol('products'),
        waitlist: readCol('waitlist'),
        settings: readCol('settings')
      };
    },

    importAll: function (data) {
      if (!data || data.app !== 'MercadoLocal-Demo') throw new Error('Archivo no válido');
      ['stores', 'products', 'waitlist', 'settings'].forEach(function (c) {
        writeCol(c, data[c] && typeof data[c] === 'object' ? data[c] : {});
      });
      localStorage.setItem(SEED_KEY, '1');
    },

    wipe: function () {
      ['stores', 'products', 'waitlist', 'settings'].forEach(function (c) { writeCol(c, {}); });
      localStorage.setItem(SEED_KEY, '1');
    },

    // Carga datos de ejemplo la primera vez que se abre la demo
    ensureSeed: function (force) {
      if (!storageOk) return;
      if (!force && localStorage.getItem(SEED_KEY)) return;
      var stores = {
        s_carne: { name: 'Carnicería Don Juan', category: '🥩 Carnicería', desc: 'La mejor carne del barrio', emoji: '🥩', color: '#DC2626' },
        s_verdu: { name: 'Verdulería La Huerta', category: '🥬 Verdulería', desc: 'Frutas y verduras frescas todos los días', emoji: '🥬', color: '#059669' },
        s_pan:   { name: 'Panadería El Trigal', category: '🍞 Panadería', desc: 'Pan casero recién horneado', emoji: '🍞', color: '#D97706' },
        s_sanlucas: { name: 'Pollería San Lucas', category: '🐔 Pollería', desc: 'Pollo fresco y elaborados caseros', emoji: '🐔', color: '#EA580C' }
      };
      var products = {
        p_asado:  { name: 'Asado de tira', storeId: 's_carne', price: 8500, stock: 24, category: 'Vacuno', unit: 'kg', emoji: '🥩' },
        p_vacio:  { name: 'Vacío', storeId: 's_carne', price: 9200, stock: 3, category: 'Vacuno', unit: 'kg', emoji: '🥩' },
        p_pollo:  { name: 'Pollo entero', storeId: 's_carne', price: 4300, stock: 0, category: 'Pollo', unit: 'unid.', emoji: '🍗' },
        p_tomate: { name: 'Tomate redondo', storeId: 's_verdu', price: 1800, stock: 40, category: 'Verduras', unit: 'kg', emoji: '🍎' },
        p_brocoli:{ name: 'Brócoli', storeId: 's_verdu', price: 1500, stock: 12, category: 'Verduras', unit: 'unid.', emoji: '🥦' },
        p_cebolla:{ name: 'Cebolla', storeId: 's_verdu', price: 900, stock: 4, category: 'Verduras', unit: 'kg', emoji: '🧅' },
        p_choclo: { name: 'Choclo', storeId: 's_verdu', price: 600, stock: 0, category: 'Verduras', unit: 'unid.', emoji: '🌽' },
        p_pan:    { name: 'Pan francés', storeId: 's_pan', price: 2200, stock: 30, category: 'Panificados', unit: 'kg', emoji: '🍞' },
        p_facturas:{ name: 'Facturas surtidas', storeId: 's_pan', price: 4800, stock: 6, category: 'Dulces', unit: 'docena', emoji: '🍬' },
        p_leche:  { name: 'Leche entera', storeId: 's_pan', price: 1300, stock: 2, category: 'Lácteos', unit: 'L', emoji: '🥛' },
        p_sl_entero:  { name: 'Pollo entero', storeId: 's_sanlucas', price: 4100, stock: 18, category: 'Pollo fresco', unit: 'unid.', emoji: '🍗' },
        p_sl_pechuga: { name: 'Pechuga', storeId: 's_sanlucas', price: 6200, stock: 9, category: 'Pollo fresco', unit: 'kg', emoji: '🍗' },
        p_sl_muslo:   { name: 'Pata muslo', storeId: 's_sanlucas', price: 3900, stock: 14, category: 'Pollo fresco', unit: 'kg', emoji: '🍗' },
        p_sl_alitas:  { name: 'Alitas', storeId: 's_sanlucas', price: 2800, stock: 4, category: 'Pollo fresco', unit: 'kg', emoji: '🍗' },
        p_sl_milas:   { name: 'Milanesas de pollo', storeId: 's_sanlucas', price: 7500, stock: 0, category: 'Elaborados', unit: 'kg', emoji: '🍗' },
        p_sl_hambur:  { name: 'Hamburguesas de pollo', storeId: 's_sanlucas', price: 5200, stock: 7, category: 'Elaborados', unit: 'caja', emoji: '🍗' },
        p_sl_huevos:  { name: 'Huevos', storeId: 's_sanlucas', price: 6900, stock: 11, category: 'Huevos', unit: 'docena', emoji: '🥚' }
      };
      writeCol('stores', stores);
      writeCol('products', products);
      writeCol('waitlist', {});
      writeCol('settings', { config: { whatsapp: '' } });
      localStorage.setItem(SEED_KEY, '1');
    }
  };

  // ── Inicio de sesión local (reemplaza a Firebase Auth) ──
  var authListeners = [];
  function currentUser() {
    try { var s = JSON.parse(localStorage.getItem(SESSION_KEY)); return s && s.email ? s : null; }
    catch (e) { return null; }
  }
  function emitAuth() { var u = currentUser(); authListeners.forEach(function (fn) { fn(u); }); }
  window.addEventListener('storage', function (e) { if (!e.key || e.key === SESSION_KEY) emitAuth(); });

  var LocalAuth = {
    demoUser: DEMO_USER,
    get currentUser() { return currentUser(); },
    signIn: function (email, password) {
      if (String(email).trim().toLowerCase() === DEMO_USER.email && password === DEMO_USER.password) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({ email: DEMO_USER.email }));
        setTimeout(emitAuth, 0);
        return Promise.resolve(currentUser());
      }
      var err = new Error('Credenciales incorrectas'); err.code = 'auth/invalid-credential';
      return Promise.reject(err);
    },
    signOut: function () {
      localStorage.removeItem(SESSION_KEY);
      setTimeout(emitAuth, 0);
      return Promise.resolve();
    },
    onChange: function (fn) { authListeners.push(fn); setTimeout(function () { fn(currentUser()); }, 0); }
  };

  window.LocalDB = LocalDB;
  window.LocalAuth = LocalAuth;
})();
