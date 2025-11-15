import React, { useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, BarChart3, HelpCircle } from 'lucide-react';

const BisectionApp = () => {
  const [step, setStep] = useState('start');
  const [studentName, setStudentName] = useState('');
  const [variant, setVariant] = useState('A');
  const [currentRow, setCurrentRow] = useState(0);
  const [currentColumn, setCurrentColumn] = useState('c');
  const [userAnswer, setUserAnswer] = useState('');
  const [tableData, setTableData] = useState([]);
  const [error, setError] = useState('');
  const [hint, setHint] = useState('');
  const [score, setScore] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const MAX_ITERATIONS = 4;

  const variants = {
    A: { 
      func: 'x^4 - x - 1', 
      displayFunc: 'x⁴ - x - 1',
      type: 'Polinomial',
      a: 1, 
      b: 2, 
      root: 1.220 
    },
    B: { 
      func: 'tan(x) - 2', 
      displayFunc: 'tan(x) - 2',
      type: 'Trigonométrica',
      a: 1, 
      b: 1.5, 
      root: 1.107 
    },
    C: { 
      func: 'cbrt(x) - 2', 
      displayFunc: '∛x - 2',
      type: 'Radical',
      a: 5, 
      b: 10, 
      root: 8 
    },
    D: { 
      func: 'log10(x) - 0.5', 
      displayFunc: 'log₁₀(x) - 0.5',
      type: 'Logarítmica',
      a: 2, 
      b: 5, 
      root: 3.162 
    },
    E: { 
      func: '2^x - 5', 
      displayFunc: '2ˣ - 5',
      type: 'Exponencial',
      a: 2, 
      b: 3, 
      root: 2.322 
    },
    F: { 
      func: 'arcsin(x) - 0.7', 
      displayFunc: 'arcsin(x) - 0.7',
      type: 'Trigonométrica Inversa',
      a: 0.5, 
      b: 1, 
      root: 0.644 
    },
    G: { 
      func: '(2x+3)/(x-2) - 4', 
      displayFunc: '(2x+3)/(x-2) - 4',
      type: 'Cociente (Racional)',
      a: 3, 
      b: 4, 
      root: 3.667 
    },
    H: { 
      func: 'cos(2x) + x', 
      displayFunc: 'cos(2x) + x',
      type: 'Trigonométrica',
      a: -1, 
      b: 0, 
      root: -0.450 
    }
  };

  const evalFunc = (x, variant) => {
    switch(variant) {
      case 'A': return Math.pow(x, 4) - x - 1;
      case 'B': return Math.tan(x) - 2;
      case 'C': return Math.cbrt(x) - 2;
      case 'D': return Math.log10(x) - 0.5;
      case 'E': return Math.pow(2, x) - 5;
      case 'F': return Math.asin(x) - 0.7;
      case 'G': return (2*x+3)/(x-2) - 4;
      case 'H': return Math.cos(2*x) + x;
      default: return 0;
    }
  };

  const startExercise = () => {
    if (!studentName.trim()) {
      setError('Por favor ingresa tu nombre');
      return;
    }
    const v = variants[variant];
    setTableData([{ 
      n: 1, 
      a: v.a, 
      b: v.b, 
      c: null, 
      fa: null, 
      fc: null, 
      signo: null
    }]);
    setCurrentRow(0);
    setCurrentColumn('c');
    setStep('solving');
    setError('');
  };

  const getColumnPrompt = (col) => {
    const row = tableData[currentRow];
    switch(col) {
      case 'a': return `¿Cuál es el nuevo valor de a?`;
      case 'b': return `¿Cuál es el nuevo valor de b?`;
      case 'c': return `Calcula c = (a + b) / 2`;
      case 'fa': return `Calcula f(a) = f(${row.a?.toFixed(4)})`;
      case 'fc': return `Calcula f(c) = f(${row.c?.toFixed(4)})`;
      case 'signo': return `¿f(a) × f(c) es positivo o negativo? Escribe: positivo o negativo`;
      default: return '';
    }
  };

  const checkAnswer = () => {
    const answer = userAnswer.trim().toLowerCase();
    const row = tableData[currentRow];
    let correct = false;

    if (currentColumn === 'a') {
      const prevRow = tableData[currentRow - 1];
      const signo = prevRow.signo;
      const expectedA = signo === 'negativo' ? prevRow.a : prevRow.c;
      const numAnswer = parseFloat(answer);
      correct = !isNaN(numAnswer) && Math.abs(numAnswer - expectedA) < 0.0001;
      
      if (correct) {
        updateTableCell('a', numAnswer);
        setCurrentColumn('b');
        setScore(score + 10);
        setError('');
        setHint('');
      } else {
        setError(`Incorrecto. Revisa el signo de la iteración anterior`);
        setHint(`Si f(a)×f(c) es negativo, la raíz está en [a,c]. Si es positivo, está en [c,b]`);
      }
    } else if (currentColumn === 'b') {
      const prevRow = tableData[currentRow - 1];
      const signo = prevRow.signo;
      const expectedB = signo === 'negativo' ? prevRow.c : prevRow.b;
      const numAnswer = parseFloat(answer);
      correct = !isNaN(numAnswer) && Math.abs(numAnswer - expectedB) < 0.0001;
      
      if (correct) {
        updateTableCell('b', numAnswer);
        setCurrentColumn('c');
        setScore(score + 10);
        setError('');
        setHint('');
      } else {
        setError(`Incorrecto. Revisa el signo de la iteración anterior`);
        setHint(`Si f(a)×f(c) es negativo, la raíz está en [a,c]. Si es positivo, está en [c,b]`);
      }
    } else if (currentColumn === 'c') {
      const expected = (row.a + row.b) / 2;
      const numAnswer = parseFloat(answer);
      correct = !isNaN(numAnswer) && Math.abs(numAnswer - expected) < 0.0001;
      
      if (correct) {
        updateTableCell('c', numAnswer);
        setCurrentColumn('fa');
        setScore(score + 10);
        setError('');
        setHint('');
      } else {
        setError(`Incorrecto. Recuerda: c = (a + b) / 2`);
        setHint(`Calcula: (${row.a.toFixed(4)} + ${row.b.toFixed(4)}) / 2 = ?`);
      }
    } else if (currentColumn === 'fa') {
      const expected = evalFunc(row.a, variant);
      const numAnswer = parseFloat(answer);
      correct = !isNaN(numAnswer) && Math.abs(numAnswer - expected) < 0.1;
      
      if (correct) {
        updateTableCell('fa', numAnswer);
        setCurrentColumn('fc');
        setScore(score + 10);
        setError('');
        setHint('');
      } else {
        setError(`Incorrecto. Sustituye x = ${row.a.toFixed(4)} en la función`);
        setHint(`Para ${variants[variant].displayFunc}, sustituye x = ${row.a.toFixed(4)}`);
      }
    } else if (currentColumn === 'fc') {
      const expected = evalFunc(row.c, variant);
      const numAnswer = parseFloat(answer);
      correct = !isNaN(numAnswer) && Math.abs(numAnswer - expected) < 0.1;
      
      if (correct) {
        updateTableCell('fc', numAnswer);
        setCurrentColumn('signo');
        setScore(score + 10);
        setError('');
        setHint('');
      } else {
        setError(`Incorrecto. Sustituye x = ${row.c.toFixed(4)} en la función`);
        setHint(`Para ${variants[variant].displayFunc}, sustituye x = ${row.c.toFixed(4)}`);
      }
    } else if (currentColumn === 'signo') {
      const producto = row.fa * row.fc;
      const expectedSign = producto < 0 ? 'negativo' : 'positivo';
      correct = answer === expectedSign;
      
      if (correct) {
        updateTableCell('signo', expectedSign);
        setScore(score + 15);
        setError('');
        setHint('');
        
        if (row.n >= MAX_ITERATIONS) {
          setStep('results');
        } else {
          const signo = expectedSign;
          let newA, newB;
          if (signo === 'negativo') {
            newA = row.a;
            newB = row.c;
          } else {
            newA = row.c;
            newB = row.b;
          }
          
          setTableData([...tableData, {
            n: row.n + 1,
            a: null,
            b: null,
            c: null,
            fa: null,
            fc: null,
            signo: null
          }]);
          setCurrentRow(currentRow + 1);
          setCurrentColumn('a');
        }
      } else {
        setError(`Incorrecto. Multiplica f(a) × f(c) y determina el signo`);
        setHint(`f(a) = ${row.fa.toFixed(4)}, f(c) = ${row.fc.toFixed(4)}. ¿Su producto es positivo o negativo?`);
      }
    }

    setUserAnswer('');
  };

  const updateTableCell = (column, value) => {
    const newData = [...tableData];
    newData[currentRow][column] = value;
    setTableData(newData);
  };

  if (step === 'start') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 p-4">
        <div className="max-w-md mx-auto mt-8 bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <BarChart3 className="w-16 h-16 mx-auto text-teal-600 mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Método de la Bisección</h1>
            <p className="text-gray-600">Set 2 - Funciones Mixtas</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre del estudiante
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="Tu nombre completo"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selecciona tu variante
              </label>
              <select
                value={variant}
                onChange={(e) => setVariant(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 text-sm"
              >
                <option value="A">Variante A ({variants.A.type}): f(x) = {variants.A.displayFunc}, intervalo [{variants.A.a}, {variants.A.b}]</option>
                <option value="B">Variante B ({variants.B.type}): f(x) = {variants.B.displayFunc}, intervalo [{variants.B.a}, {variants.B.b}]</option>
                <option value="C">Variante C ({variants.C.type}): f(x) = {variants.C.displayFunc}, intervalo [{variants.C.a}, {variants.C.b}]</option>
                <option value="D">Variante D ({variants.D.type}): f(x) = {variants.D.displayFunc}, intervalo [{variants.D.a}, {variants.D.b}]</option>
                <option value="E">Variante E ({variants.E.type}): f(x) = {variants.E.displayFunc}, intervalo [{variants.E.a}, {variants.E.b}]</option>
                <option value="F">Variante F ({variants.F.type}): f(x) = {variants.F.displayFunc}, intervalo [{variants.F.a}, {variants.F.b}]</option>
                <option value="G">Variante G ({variants.G.type}): f(x) = {variants.G.displayFunc}, intervalo [{variants.G.a}, {variants.G.b}]</option>
                <option value="H">Variante H ({variants.H.type}): f(x) = {variants.H.displayFunc}, intervalo [{variants.H.a}, {variants.H.b}]</option>
              </select>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <button
              onClick={startExercise}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 shadow-md"
            >
              Comenzar Ejercicio
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'solving') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 p-4 pb-24">
        <div className="max-w-4xl mx-auto mt-4">
          <div className="bg-white rounded-2xl shadow-xl p-4 mb-4">
            <div className="flex justify-between items-center mb-2">
              <div>
                <h2 className="text-lg font-bold text-gray-800">{studentName}</h2>
                <p className="text-xs text-gray-600">Variante {variant} - {variants[variant].type}</p>
              </div>
              <span className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm font-medium">
                {score} pts
              </span>
            </div>

            <div className="bg-teal-50 rounded-lg p-3 mb-3">
              <p className="text-xs text-gray-700 mb-1">Función: <span className="font-mono font-semibold">{variants[variant].displayFunc}</span></p>
              <p className="text-xs text-gray-700">Iteraciones a realizar: <span className="font-semibold">4</span></p>
            </div>

            <button
              onClick={() => setShowHelp(!showHelp)}
              className="flex items-center gap-2 text-sm text-teal-600 hover:text-teal-800 mb-2"
            >
              <HelpCircle className="w-4 h-4" />
              {showHelp ? 'Ocultar ayuda' : 'Ver ayuda y video explicativo'}
            </button>

            {showHelp && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3 text-xs space-y-3">
                <div>
                  <p className="font-semibold mb-2">Recordatorio:</p>
                  <ul className="space-y-1 text-gray-700">
                    <li>• c = (a + b) / 2</li>
                    <li>• Si f(a) × f(c) {'<'} 0 → la raíz está en [a, c]</li>
                    <li>• Si f(a) × f(c) {'>'} 0 → la raíz está en [c, b]</li>
                    <li>• Se realizan exactamente 4 iteraciones</li>
                  </ul>
                </div>
                
                <div>
                  <p className="font-semibold mb-2">Video explicativo:</p>
                  <div className="bg-white rounded p-2">
                    <p className="text-gray-700 mb-2">Ejemplo resuelto: f(x) = x² - 2, intervalo [1, 2]</p>
                    <div className="aspect-video bg-gray-200 rounded flex items-center justify-center">
                      <iframe 
                        width="100%" 
                        height="100%" 
                        src="https://www.youtube.com/embed/zNLGxKRe0HM" 
                        title="Método de la Bisección - Ejemplo"
                        frameBorder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowFullScreen
                        className="rounded"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-4 mb-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="px-2 py-2 text-left font-semibold text-gray-700">n</th>
                  <th className="px-2 py-2 text-left font-semibold text-gray-700">a</th>
                  <th className="px-2 py-2 text-left font-semibold text-gray-700">b</th>
                  <th className="px-2 py-2 text-left font-semibold text-gray-700">c</th>
                  <th className="px-2 py-2 text-left font-semibold text-gray-700">f(a)</th>
                  <th className="px-2 py-2 text-left font-semibold text-gray-700">f(c)</th>
                  <th className="px-2 py-2 text-left font-semibold text-gray-700">signo</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map((row, idx) => (
                  <tr key={idx} className={`border-b ${idx === currentRow ? 'bg-teal-50' : ''}`}>
                    <td className="px-2 py-2 font-semibold text-gray-800">{row.n}</td>
                    <td className={`px-2 py-2 ${idx === currentRow && currentColumn === 'a' ? 'bg-yellow-100' : ''}`}>
                      {row.a !== null ? row.a.toFixed(4) : idx === currentRow && currentColumn === 'a' ? '?' : '-'}
                    </td>
                    <td className={`px-2 py-2 ${idx === currentRow && currentColumn === 'b' ? 'bg-yellow-100' : ''}`}>
                      {row.b !== null ? row.b.toFixed(4) : idx === currentRow && currentColumn === 'b' ? '?' : '-'}
                    </td>
                    <td className={`px-2 py-2 ${idx === currentRow && currentColumn === 'c' ? 'bg-yellow-100' : ''}`}>
                      {row.c !== null ? row.c.toFixed(4) : idx === currentRow && currentColumn === 'c' ? '?' : '-'}
                    </td>
                    <td className={`px-2 py-2 ${idx === currentRow && currentColumn === 'fa' ? 'bg-yellow-100' : ''}`}>
                      {row.fa !== null ? row.fa.toFixed(4) : idx === currentRow && currentColumn === 'fa' ? '?' : '-'}
                    </td>
                    <td className={`px-2 py-2 ${idx === currentRow && currentColumn === 'fc' ? 'bg-yellow-100' : ''}`}>
                      {row.fc !== null ? row.fc.toFixed(4) : idx === currentRow && currentColumn === 'fc' ? '?' : '-'}
                    </td>
                    <td className={`px-2 py-2 text-xs ${idx === currentRow && currentColumn === 'signo' ? 'bg-yellow-100' : ''}`}>
                      {row.signo !== null ? row.signo : idx === currentRow && currentColumn === 'signo' ? '?' : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-4 fixed bottom-4 left-4 right-4 max-w-4xl mx-auto">
            <div className="mb-3">
              <p className="font-medium text-gray-800 mb-1">{getColumnPrompt(currentColumn)}</p>
              <p className="text-xs text-gray-600">Iteración {tableData[currentRow]?.n}, columna: {currentColumn}</p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && checkAnswer()}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                placeholder="Tu respuesta..."
                autoFocus
              />
              <button
                onClick={checkAnswer}
                className="bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-3 rounded-lg transition duration-200"
              >
                ✓
              </button>
            </div>

            {error && (
              <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-2 flex items-start gap-2">
                <XCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-red-700 font-medium">{error}</p>
                  {hint && <p className="text-xs text-red-600 mt-1">{hint}</p>}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (step === 'results') {
    const finalRow = tableData[tableData.length - 1];
    const finalRoot = finalRow.c || (finalRow.a + finalRow.b) / 2;
    const maxScore = 240;
    const percentage = (score / maxScore * 100).toFixed(0);

    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 p-4">
        <div className="max-w-4xl mx-auto mt-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-4">
            <div className="text-center mb-6">
              <CheckCircle className="w-20 h-20 mx-auto text-green-500 mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">¡Ejercicio Completado!</h2>
              <p className="text-gray-600">{studentName} - Variante {variant} ({variants[variant].type})</p>
            </div>

            <div className="bg-gradient-to-r from-teal-500 to-emerald-500 rounded-lg p-6 text-white mb-6">
              <p className="text-sm opacity-90 mb-1">Tu puntuación</p>
              <p className="text-4xl font-bold">{score} / {maxScore}</p>
              <p className="text-sm opacity-90 mt-1">{percentage}% de precisión</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Raíz aproximada</p>
                <p className="text-2xl font-bold text-gray-800">{finalRoot.toFixed(6)}</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Iteraciones realizadas</p>
                <p className="text-2xl font-bold text-gray-800">{tableData.length}</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6 overflow-x-auto">
              <p className="text-sm font-semibold text-gray-700 mb-3">Tabla completa de iteraciones (4 iteraciones)</p>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="px-2 py-1 text-left">n</th>
                    <th className="px-2 py-1 text-left">a</th>
                    <th className="px-2 py-1 text-left">b</th>
                    <th className="px-2 py-1 text-left">c</th>
                    <th className="px-2 py-1 text-left">f(a)</th>
                    <th className="px-2 py-1 text-left">f(c)</th>
                    <th className="px-2 py-1 text-left">signo</th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((row, idx) => (
                    <tr key={idx} className="border-b border-gray-200">
                      <td className="px-2 py-1">{row.n}</td>
                      <td className="px-2 py-1">{row.a?.toFixed(4)}</td>
                      <td className="px-2 py-1">{row.b?.toFixed(4)}</td>
                      <td className="px-2 py-1">{row.c?.toFixed(4)}</td>
                      <td className="px-2 py-1">{row.fa?.toFixed(4)}</td>
                      <td className="px-2 py-1">{row.fc?.toFixed(4)}</td>
                      <td className="px-2 py-1">{row.signo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              onClick={() => {
                setStep('start');
                setTableData([]);
                setScore(0);
                setCurrentRow(0);
                setStudentName('');
              }}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-lg transition duration-200"
            >
              Realizar Otro Ejercicio
            </button>
          </div>
        </div>
      </div>
    );
  }
};

export default BisectionApp;