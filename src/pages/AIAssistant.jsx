import React, { useState, useRef, useEffect } from 'react';
import { authService } from '../services/auth';
import { aiService } from '../services/aiService';
import { useNavigate } from 'react-router-dom';

const AIAssistant = () => {
  const [mensaje, setMensaje] = useState('');
  const [conversacion, setConversacion] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mostrandoOpciones, setMostrandoOpciones] = useState(false);
  const [opcionesSeleccionadas, setOpcionesSeleccionadas] = useState({});
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => {
    setConversacion([{
      tipo: 'ia',
      contenido: `¡Hola! 🌿 Soy EcoAsistente, tu experto ambiental.

🎯 **Tengo varias formas de ayudarte:**

📝 **¿Quieres reportar un problema ambiental?** 
Te daré MÚLTIPLES opciones para abordarlo.

🤔 **¿Tienes dudas específicas?**
Pregúntame sobre contaminación, reciclaje, sostenibilidad...

🔍 **¿Necesitas información?**
Tengo datos sobre derechos ambientales, autoridades, procedimientos.

💚 **¿En qué te puedo ayudar hoy?**`,
      timestamp: new Date(),
      tieneOpciones: false
    }]);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversacion]);

  // Función para formatear mensajes con opciones
  const formatearMensajeConOpciones = (contenido) => {
    const lineas = contenido.split('\n');
    let enOpciones = false;
    let opcionActual = '';
    const opciones = [];

    lineas.forEach(linea => {
      if (linea.match(/^(📍|🔄|🌟|📋|🔰|\*\*Opción|\*\*OPCIÓN)/)) {
        enOpciones = true;
        opcionActual = linea.trim();
      } else if (enOpciones && linea.trim() && !linea.match(/^[•\-]/)) {
        enOpciones = false;
      }
      
      if (enOpciones && opcionActual) {
        opciones.push(linea);
      }
    });

    return { contenido, opciones: opciones.length > 0 ? opciones : null };
  };

  // Función para seleccionar una opción
  const seleccionarOpcion = (opcionTexto) => {
    setOpcionesSeleccionadas(prev => ({
      ...prev,
      [conversacion.length - 1]: opcionTexto
    }));
    setMensaje(`Quiero saber más sobre: ${opcionTexto}`);
    setMostrandoOpciones(false);
  };

  const enviarMensaje = async (e) => {
    e.preventDefault();
    if (!mensaje.trim() || loading) return;

    const userMessage = {
      tipo: 'usuario',
      contenido: mensaje,
      timestamp: new Date(),
      tieneOpciones: false
    };

    setConversacion(prev => [...prev, userMessage]);
    setLoading(true);
    setError('');
    setMensaje('');

    try {
      const historial = conversacion.map(msg => ({
        role: msg.tipo === 'usuario' ? 'user' : 'assistant',
        content: msg.contenido
      }));

      const result = await aiService.chatWithAI(mensaje, historial);
      
      const mensajeFormateado = formatearMensajeConOpciones(result.respuesta);
      
      const aiMessage = {
        tipo: 'ia',
        contenido: mensajeFormateado.contenido,
        timestamp: new Date(),
        modelo: result.modelo,
        tieneOpciones: mensajeFormateado.opciones !== null,
        opciones: mensajeFormateado.opciones,
        tipo_respuesta: result.tipo_respuesta
      };

      setConversacion(prev => [...prev, aiMessage]);
      
      if (mensajeFormateado.opciones) {
        setMostrandoOpciones(true);
      }

    } catch (err) {
      console.error('Error completo:', err);
      setError('Error al comunicarse con el asistente: ' + (err.response?.data?.error || err.message || 'Error desconocido'));
      
      const errorMessage = {
        tipo: 'ia',
        contenido: 'Lo siento, estoy teniendo problemas técnicos. Por favor, intenta de nuevo en unos momentos. 🛠️',
        timestamp: new Date(),
        error: true,
        tieneOpciones: false
      };
      
      setConversacion(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const sugerenciasRapidas = [
    "📝 Quiero reportar contaminación de agua",
    "🔊 Tengo problema de ruido en mi barrio", 
    "🗑️ Hay acumulación de basura en mi zona",
    "💨 Reportar contaminación del aire",
    "🌳 ¿Cómo detener la deforestación?",
    "🔍 Necesito información sobre reciclaje",
    "👥 ¿Cómo organizar una limpieza comunitaria?",
    "📞 ¿A qué autoridades contactar?"
  ];

  const usarSugerencia = (sugerencia) => {
    setMensaje(sugerencia);
  };

  // Componente para renderizar opciones
  const RenderOpciones = ({ opciones, mensajeIndex }) => {
    if (!opciones || opciones.length === 0) return null;

    const opcionSeleccionada = opcionesSeleccionadas[mensajeIndex];

    return (
      <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-pink-50 rounded-lg border border-primary-green/30">
        <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
          <span className="text-lg mr-2">🎯</span>
          Elige una opción para profundizar:
        </h4>
        <div className="space-y-2">
          {opciones.map((opcion, index) => {
            if (!opcion.trim() || opcion.length < 10) return null;
            
            return (
              <button
                key={index}
                onClick={() => seleccionarOpcion(opcion)}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  opcionSeleccionada === opcion
                    ? 'bg-primary-green text-white border-primary-green shadow-md'
                    : 'bg-white border-gray-200 hover:border-primary-green hover:bg-green-50 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <span className={`text-lg flex-shrink-0 ${
                    opcionSeleccionada === opcion ? 'text-white' : 'text-primary-green'
                  }`}>
                    {index === 0 ? '📍' : index === 1 ? '🔄' : index === 2 ? '🌟' : '📋'}
                  </span>
                  <span className="text-sm font-medium">{opcion}</span>
                </div>
              </button>
            );
          })}
        </div>
        
        {opcionSeleccionada && (
          <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700 flex items-center">
              <span className="mr-2">💡</span>
              <strong>Opción seleccionada:</strong> "{opcionSeleccionada}"
            </p>
            <p className="text-xs text-blue-600 mt-1">
              Escribe tu mensaje o modifica la sugerencia antes de enviar
            </p>
          </div>
        )}
      </div>
    );
  };

  // Componente para renderizar mensajes
  const RenderMensaje = ({ msg, index }) => {
    const esUsuario = msg.tipo === 'usuario';
    
    return (
      <div
        className={`flex mb-6 ${
          esUsuario ? 'justify-end' : 'justify-start'
        }`}
      >
        <div
          className={`max-w-4/5 rounded-2xl p-5 ${
            esUsuario
              ? 'bg-gradient-to-r from-primary-green to-primary-green-dark text-white rounded-br-none shadow-lg'
              : msg.error
              ? 'bg-red-50 text-red-800 border-2 border-red-200'
              : 'bg-white border-2 border-primary-pink/20 text-gray-800 rounded-bl-none shadow-md'
          }`}
        >
          {/* Avatar */}
          <div className="flex items-center mb-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
              esUsuario ? 'bg-white text-primary-green' : 'bg-gradient-to-r from-primary-pink to-primary-green text-white'
            }`}>
              {esUsuario ? '👤' : '🤖'}
            </div>
            <div className="flex-1">
              <span className="font-semibold text-sm">
                {esUsuario ? 'Tú' : 'EcoAsistente'}
              </span>
              <span className={`text-xs ml-2 ${
                esUsuario ? 'text-green-100' : 'text-gray-500'
              }`}>
                {msg.timestamp.toLocaleTimeString('es-ES', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </span>
            </div>
          </div>

          {/* Contenido del mensaje */}
          <div className="whitespace-pre-line text-sm leading-relaxed">
            {msg.contenido.split('\n').map((line, i) => {
              if (line.match(/^\*\*.+?\*\*/)) {
                return (
                  <div key={i} className="font-semibold text-base mt-2 mb-1 text-primary-pink">
                    {line.replace(/\*\*/g, '')}
                  </div>
                );
              }
              if (line.match(/^(📍|🔄|🌟|📋|🔰|\*\*Opción|\*\*OPCIÓN)/)) {
                return (
                  <div key={i} className="font-semibold mt-3 mb-2 flex items-center text-primary-green">
                    <span className="mr-2">{line.match(/[📍🔄🌟📋🔰]/)?.[0] || '•'}</span>
                    {line}
                  </div>
                );
              }
              if (line.match(/^[•\-]/)) {
                return (
                  <div key={i} className="flex items-start ml-4 mb-1">
                    <span className="mr-2 text-primary-green">•</span>
                    <span>{line.replace(/^[•\-]\s*/, '')}</span>
                  </div>
                );
              }
              return <div key={i}>{line}</div>;
            })}
          </div>

          {/* Opciones si las hay - CORREGIDO: "esUsuario" en lugar de "esuario" */}
          {!esUsuario && msg.tieneOpciones && (
            <RenderOpciones opciones={msg.opciones} mensajeIndex={index} />
          )}

          {/* Modelo usado */}
          {!esUsuario && msg.modelo && (
            <div className="mt-2 pt-2 border-t border-gray-200 border-opacity-30">
              <span className="text-xs text-gray-500">
                Modelo: {msg.modelo}
                {msg.tipo_respuesta && ` • ${msg.tipo_respuesta}`}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-pink to-primary-green bg-clip-text text-transparent">
          EcoAsistente Pro
        </h1>
        <p className="text-gray-600 mt-2">Tu experto ambiental con múltiples soluciones</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-primary-pink/20 overflow-hidden">
        {/* Header del Chat */}
        <div className="bg-gradient-to-r from-primary-pink to-primary-green p-6 text-white">
          <div className="flex items-center space-x-4">
            <div className="text-4xl bg-white bg-opacity-20 p-3 rounded-2xl">🤖</div>
            <div>
              <h2 className="text-2xl font-bold">EcoAsistente Pro</h2>
              <p className="text-pink-100">Especialista en soluciones ambientales múltiples</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">✨ Múltiples opciones</span>
            <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">🌿 Soluciones prácticas</span>
            <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">👥 Enfoque comunitario</span>
          </div>
        </div>

        {/* Área de Mensajes */}
        <div className="h-96 overflow-y-auto p-6 bg-gradient-to-br from-gray-50 to-green-50 custom-scrollbar">
          {conversacion.map((msg, index) => (
            <RenderMensaje key={index} msg={msg} index={index} />
          ))}
          
          {loading && (
            <div className="flex justify-start mb-6">
              <div className="bg-white border-2 border-primary-pink/20 rounded-2xl rounded-bl-none p-5 shadow-md">
                <div className="flex items-center space-x-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-primary-green rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-primary-pink rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-primary-green rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                  <div className="text-gray-600 font-medium">EcoAsistente está analizando múltiples opciones...</div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Sugerencias Rápidas */}
        {conversacion.length <= 2 && (
          <div className="p-4 border-t border-gray-200 bg-white">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
              <span className="text-lg mr-2">🚀</span>
              Elige una consulta rápida:
            </h3>
            <div className="flex flex-wrap gap-2">
              {sugerenciasRapidas.map((sugerencia, index) => (
                <button
                  key={index}
                  onClick={() => usarSugerencia(sugerencia)}
                  className="bg-white border border-primary-green text-primary-green px-4 py-2 rounded-full text-sm hover:bg-primary-green hover:text-white transition-all hover:shadow-md"
                >
                  {sugerencia}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Formulario de Mensaje */}
        <div className="border-t border-gray-200 p-4 bg-white">
          <form onSubmit={enviarMensaje} className="flex space-x-4">
            <div className="flex-1 relative">
              <input
                type="text"
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                placeholder="Escribe tu consulta ambiental o elige una opción..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-pink focus:border-transparent pr-24 transition-all"
                disabled={loading}
              />
              {mostrandoOpciones && (
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                    Opciones activas
                  </span>
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={loading || !mensaje.trim()}
              className="bg-gradient-to-r from-primary-pink to-primary-green text-white px-8 py-3 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50 flex items-center space-x-2 shadow-lg hover:shadow-xl"
            >
              <span>📤</span>
              <span>Enviar</span>
            </button>
          </form>
          
          <div className="mt-2 text-xs text-gray-500 flex justify-between">
            <span>💡 Siempre te daré múltiples opciones de solución</span>
            <span>🌿 Respuestas prácticas y específicas</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-lg mt-4">
          <div className="flex items-center">
            <span className="text-lg mr-2">⚠️</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Información adicional */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border border-primary-green/20 text-center">
          <div className="text-2xl mb-2">🎯</div>
          <h3 className="font-semibold text-primary-green">Múltiples Opciones</h3>
          <p className="text-sm text-gray-600">Siempre recibirás diferentes enfoques para tu problema</p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-primary-pink/20 text-center">
          <div className="text-2xl mb-2">💚</div>
          <h3 className="font-semibold text-primary-pink">Soluciones Prácticas</h3>
          <p className="text-sm text-gray-600">Pasos concretos que puedes implementar inmediatamente</p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-primary-green/20 text-center">
          <div className="text-2xl mb-2">👥</div>
          <h3 className="font-semibold text-primary-green">Enfoque Comunitario</h3>
          <p className="text-sm text-gray-600">Opciones para actuar individualmente o en comunidad</p>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;