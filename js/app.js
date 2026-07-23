import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { 
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  limit
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

 // -----------------------------
    // DATOS DEL JUEGO
    // -----------------------------

    const juego = {

    jugador:"",

    puntuacion:0,

    puntuacionFinal:0,

    preguntaActual:0,
    
    preguntasPartida:[],

    inicio:0,

    tiempo:0,

    temporizador:null,
    pausaInicio: 0,
    tiempoPausado:0
    

};
const firebaseConfig = {
  apiKey: "AIzaSyCYskcqOlh8JW4Ju75QA6PZBxPNlobl4M",
  authDomain: "reto-eclipse-2026.firebaseapp.com",
  projectId: "reto-eclipse-2026",
  storageBucket: "reto-eclipse-2026.firebasestorage.app",
  messagingSenderId: "2996846246",
  appId: "1:2996846246:web:d694769be5668831903e67",
  measurementId: "G-83BZ0R0QJY"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar Firestore
const db = getFirestore(app);


async function guardarResultado(){
    console.log("INTENTO GUARDAR RESULTADO");

    try{

      await addDoc(collection(db,"ranking"),{

    nombre: juego.jugador,

    aciertos: juego.puntuacion,

    tiempo: juego.tiempo,

    puntuacion: juego.puntuacionFinal,

    fecha: serverTimestamp()

});


        console.log("Resultado guardado correctamente");


    }catch(error){

        console.error("Error guardando resultado:", error);

    }

}

async function cargarRanking() {

    const rankingRef = collection(db, "ranking");

    const q = query(
        rankingRef,
        orderBy("puntuacion", "desc"),
        orderBy("tiempo", "asc")
    );

    const datos = await getDocs(q);

    const lista = document.getElementById("ranking");

    lista.innerHTML = "";

    const jugadores = [];

    datos.forEach((doc) => {
        jugadores.push(doc.data());
    });

    // Buscar la posición del jugador actual
    let miPosicion = -1;

    for (let i = 0; i < jugadores.length; i++) {

        if (
            jugadores[i].nombre === juego.jugador &&
            jugadores[i].puntuacion === juego.puntuacionFinal &&
            jugadores[i].tiempo === juego.tiempo
        ) {
            miPosicion = i + 1;
            break;
        }

    }

    // Mostrar solo el Top 5
    jugadores.slice(0, 5).forEach((jugador, index) => {

        let puesto = `${index + 1}º`;

let clase = "";
let clasePuesto = "";

if (index === 0) {
    puesto = "🥇";
    clase = "campeon";
}
else if (index === 1) {
    puesto = "🥈";
}
else if (index === 2) {
    puesto = "🥉";
}
else{
    clasePuesto = "puesto-normal";
}

        lista.innerHTML += `
            <div class="fila-ranking ${clase}">

                <div class="puesto ${clasePuesto}">
    ${puesto}
</div>

                <div class="datos-jugador">

                    <div class="nombre">
                        ${jugador.nombre}
                    </div>

                    <div class="estadisticas">
                        ⭐ ${jugador.puntuacion} puntos
                        &nbsp;&nbsp;|&nbsp;&nbsp;
                        ⏱ ${jugador.tiempo}s
                    </div>

                </div>

            </div>
        `;

    });

    lista.innerHTML += `

        <div class="mi-resultado">

            <h3>🎯 Tu resultado</h3>

            <p>

                Has quedado en el puesto
                <strong>${miPosicion}</strong>
                de
                <strong>${jugadores.length}</strong>
                participantes.

            </p>

            <p>

                ⭐ ${juego.puntuacionFinal} puntos

                <br>

                ⏱ ${juego.tiempo} segundos

            </p>

        </div>

    `;

}

document.addEventListener("DOMContentLoaded", () => {

    crearEstrellas();

setInterval(()=>{

    crearEstrellaFugaz();

},25000);

    // -----------------------------
    // PANTALLAS
    // -----------------------------

   const pantallas = {

    inicio: document.querySelector(".contenedor"),
    instrucciones: document.getElementById("pantallaInstrucciones"),
    juego: document.getElementById("pantallaJuego"),
    respuesta: document.getElementById("pantallaRespuesta"),
    curiosidad: document.getElementById("pantallaCuriosidad"),
    resultado: document.getElementById("pantallaResultado"),
    ranking: document.getElementById("pantallaRanking")

};

    function mostrarPantalla(nombre){

        Object.values(pantallas).forEach(p=>{

            p.style.display="none";

        });

        pantallas[nombre].style.display="block";

    }

    // -----------------------------
    // ELEMENTOS
    // -----------------------------

    const inputNombre = document.getElementById("nombre");

    const btnComenzar = document.getElementById("btnComenzar");

    const btnEmpezar = document.getElementById("btnEmpezar");

    const preguntaHTML = document.getElementById("pregunta");

    const contadorHTML = document.getElementById("contadorPregunta");

    const barra = document.querySelector(".progreso");

    const botones = document.querySelectorAll(".respuesta");

    const textoCuriosidad =
        document.querySelector("#pantallaCuriosidad .descripcion");

   const btnSiguiente = document.getElementById("btnSiguiente");
   console.log("BOTON SIGUIENTE:", btnSiguiente);

   
// -----------------------------
// MEZCLAR ARRAYS
// -----------------------------

function mezclar(array){

    const copia = [...array];


    for(let i = copia.length - 1; i > 0; i--){

        const j = Math.floor(Math.random() * (i + 1));


        [copia[i], copia[j]] = [copia[j], copia[i]];

    }


    return copia;

}
    // -----------------------------
    // MEZCLAR RESPUESTAS
    // -----------------------------

function mezclarRespuestas(pregunta){

    const respuestas = pregunta.respuestas.map((texto, indice)=>{

        return {
            texto:texto,
            correcta: indice === pregunta.correcta
        };

    });


    const mezcladas = mezclar(respuestas);


    return {

        respuestas: mezcladas.map(r=>r.texto),

        correcta: mezcladas.findIndex(r=>r.correcta)

    };

}

    // -----------------------------
    // INICIAR JUEGO
    // -----------------------------

    function iniciarJuego(){

    juego.preguntaActual = 0;
    juego.puntuacion = 0;
    juego.tiempoPausado = 0;
juego.pausaInicio = 0;


    // Elegimos 10 preguntas aleatorias
    juego.preguntasPartida = mezclar(preguntas).slice(0,10);


    cargarPregunta();
    iniciarCronometro();
    barra.style.width = "0%";

}

function iniciarCronometro(){

    juego.inicio = Date.now();


    juego.temporizador = setInterval(()=>{


        const segundos =
            Math.floor((Date.now()-juego.inicio)/1000);


        const minutos =
            Math.floor(segundos/60);


        const resto =
            segundos % 60;


        document.getElementById("cronometro").textContent =
        `⏱️ ${String(minutos).padStart(2,"0")}:${String(resto).padStart(2,"0")}`;


    },1000);

}
    // -----------------------------
    // CARGAR PREGUNTA
    // -----------------------------

/// -----------------------------
// CARGAR PREGUNTA
// -----------------------------

function cargarPregunta(){

    console.log("Pregunta actual:", juego.preguntaActual);


    const preguntaOriginal =
        juego.preguntasPartida[juego.preguntaActual];


    const preguntaMezclada =
        mezclarRespuestas(preguntaOriginal);


    // Guardamos la respuesta correcta de esta pregunta
    juego.correctaActual = preguntaMezclada.correcta;


    contadorPregunta.textContent =
        `Pregunta ${juego.preguntaActual + 1} / 10`;


    preguntaHTML.textContent =
        preguntaOriginal.pregunta;


    botones.forEach((boton, indice)=>{


        boton.textContent =
            preguntaMezclada.respuestas[indice];


        boton.dataset.respuesta = indice;


        boton.onclick = function(){

            comprobarRespuesta(
                Number(boton.dataset.respuesta)
            );

        };


    });
    const barra = document.querySelector(".progreso");

const porcentaje =
((juego.preguntaActual + 1) / juego.preguntasPartida.length) * 100;

barra.style.width = porcentaje + "%";

}



// -----------------------------
// COMPROBAR RESPUESTA
// -----------------------------

function comprobarRespuesta(indiceRespuesta){


    const pregunta =
        juego.preguntasPartida[juego.preguntaActual];


    const textoRespuesta =
        document.getElementById("textoRespuesta");


    if(indiceRespuesta === juego.correctaActual){


        juego.puntuacion++;

        textoRespuesta.textContent =
            "✅ ¡Correcto!";


    } else {


        textoRespuesta.textContent =
            "❌ Incorrecto";


    }


    mostrarPantalla("respuesta");


}



// -----------------------------
// BOTÓN CONTINUAR A CURIOSIDAD
// -----------------------------

btnRespuestaContinuar.addEventListener("click",()=>{


    const pregunta =
        juego.preguntasPartida[juego.preguntaActual];


    textoCuriosidad.textContent =
        pregunta.curiosidad;
    juego.pausaInicio = Date.now();

    mostrarPantalla("curiosidad");


});
// -----------------------------
// SIGUIENTE PREGUNTA
// -----------------------------

function siguientePregunta(){
juego.tiempoPausado += Date.now() - juego.pausaInicio;
    juego.preguntaActual++;

    console.log("Pregunta actual:", juego.preguntaActual);


    // Si ya hemos respondido las 10 preguntas
    if(juego.preguntaActual >= 10){

        terminarJuego();

        return;

    }


    mostrarPantalla("juego");

    cargarPregunta();

}


  // -----------------------------
// TERMINAR JUEGO
// -----------------------------

async function terminarJuego(){

    clearInterval(juego.temporizador);

    // Tiempo total en segundos
    juego.tiempo = Math.floor(
    (
        Date.now()
        - juego.inicio
        - juego.tiempoPausado
    ) / 1000
);

    // Bonus de velocidad
    const bonusVelocidad = Math.max(
        0,
        300 - juego.tiempo
    );

    // Puntuación final
    juego.puntuacionFinal =
        (juego.puntuacion * 100) + bonusVelocidad;

    // Guardar en Firebase
    await guardarResultado();

    // Cargar ranking
    await cargarRanking();

    const descripcion =
    document.querySelector("#pantallaResultado .descripcion");

    descripcion.innerHTML = `

<strong>${juego.puntuacion} / 10 aciertos</strong>

<br><br>

⭐ Puntuación:
<strong>${juego.puntuacionFinal}</strong>

<br><br>

⏱ Tiempo:
${juego.tiempo} segundos

<br><br>

¡Gracias por participar!

`;

    mostrarPantalla("resultado");

}



    // -----------------------------
    // BOTÓN SIGUIENTE
    // -----------------------------

  btnSiguiente.addEventListener("click",()=>{

    console.log("HE PULSADO SIGUIENTE");

    siguientePregunta();

});



    // -----------------------------
    // BOTÓN COMENZAR
    // -----------------------------

    btnComenzar.addEventListener("click",()=>{

        if(inputNombre.value.trim()===""){

            alert("Escribe tu nombre.");

            return;

        }

        juego.jugador = inputNombre.value.trim();

        mostrarPantalla("instrucciones");

    });



    // -----------------------------
    // BOTÓN EMPEZAR
    // -----------------------------

    btnEmpezar.addEventListener("click",()=>{

        mostrarPantalla("juego");

        iniciarJuego();

    });
        // -----------------------------
    // BOTÓN VER CLASIFICACIÓN
    // -----------------------------

    const btnRanking = document.querySelector("#pantallaResultado button");

    if(btnRanking){

       btnRanking.addEventListener("click", async ()=>{

    await cargarRanking();

    mostrarPantalla("ranking");

});
    }



    // -----------------------------
    // BOTÓN VOLVER AL INICIO
    // -----------------------------

    const btnVolver = document.querySelector("#pantallaRanking button");

    if(btnVolver){

        btnVolver.addEventListener("click",()=>{

            inputNombre.value="";

            mostrarPantalla("inicio");

        });

    }



    // -----------------------------
    // INICIO
    // -----------------------------

    mostrarPantalla("inicio");

});

// -------------
// ESTRELLAS
//--------------
function crearEstrellas(){

    const cielo = document.getElementById("estrellas");

    for(let i=0;i<120;i++){

        const estrella = document.createElement("div");

        estrella.className="estrella";

        const tamaño=Math.random()*3+1;

        estrella.style.width=tamaño+"px";

        estrella.style.height=tamaño+"px";

        estrella.style.left=Math.random()*100+"%";

        estrella.style.top=Math.random()*100+"%";

        estrella.style.opacity=Math.random();

        estrella.style.boxShadow=
        `0 0 ${Math.random()*10+4}px white`;

        estrella.style.animationDuration=
        (Math.random()*4+2)+"s";

        estrella.style.animationDelay=
        (Math.random()*5)+"s";

        cielo.appendChild(estrella);

    }

}
function crearEstrellaFugaz(){

    const cielo=document.getElementById("estrellas");

    const fugaz=document.createElement("div");

    fugaz.className="fugaz";

    fugaz.style.left=Math.random()*70+"%";

    fugaz.style.top=Math.random()*40+"%";

    cielo.appendChild(fugaz);

    setTimeout(()=>{

        fugaz.remove();

    },1200);

}