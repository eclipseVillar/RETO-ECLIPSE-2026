document.addEventListener("DOMContentLoaded", function () {


const juego = {

    jugador: "",
    puntuacion: 0,
    preguntaActual: 0

};



const pantallas = {

    inicio: document.querySelector(".contenedor"),
    instrucciones: document.getElementById("pantallaInstrucciones"),
    juego: document.getElementById("pantallaJuego"),
    curiosidad: document.getElementById("pantallaCuriosidad"),
    resultado: document.getElementById("pantallaResultado"),
    ranking: document.getElementById("pantallaRanking")

};



function mostrarPantalla(nombre){

    for(const pantalla in pantallas){

        pantallas[pantalla].style.display="none";

    }

    pantallas[nombre].style.display="block";

}



const btnComenzar = document.getElementById("btnComenzar");
const btnEmpezar = document.getElementById("btnEmpezar");
const btnSiguiente = document.getElementById("continuar");

const nombre = document.getElementById("nombre");

const botones = document.querySelectorAll(".respuesta");

const textoCuriosidad = document.getElementById("textoCuriosidad");





function cargarPregunta(){

    const pregunta = preguntas[juego.preguntaActual];

    document.getElementById("pregunta").textContent =
        pregunta.pregunta;


    botones.forEach((boton, indice) => {


        boton.textContent = pregunta.respuestas[indice];


        boton.dataset.respuesta = indice;


        boton.onclick = () => {

console.log("Botón pulsado", boton.dataset.respuesta);
            comprobarRespuesta(Number(boton.dataset.respuesta));

        };


    });

}





function comprobarRespuesta(indiceRespuesta){

    const pregunta = preguntas[juego.preguntaActual];

    console.log("Respuesta pulsada:", indiceRespuesta);
    console.log("Respuesta correcta:", pregunta.correcta);


    if(indiceRespuesta === pregunta.correcta){

        juego.puntuacion++;

        console.log("CORRECTO");

    }else{

        console.log("INCORRECTO");

    }


    textoCuriosidad.textContent = pregunta.curiosidad;

    mostrarPantalla("curiosidad");

}







btnComenzar.addEventListener("click",function(){


    if(nombre.value.trim()===""){


        alert("Por favor escribe tu nombre.");

        return;


    }


    juego.jugador = nombre.value.trim();


    mostrarPantalla("instrucciones");


});






btnEmpezar.addEventListener("click",function(){


    juego.preguntaActual = 0;

    juego.puntuacion = 0;


    mostrarPantalla("juego");


    cargarPregunta();


});






botones.forEach((boton)=>{


    boton.addEventListener("click",function(){


        comprobarRespuesta(
            Number(boton.dataset.respuesta)
        );


    });


});






btnSiguiente.addEventListener("click",function(){



    juego.preguntaActual++;



    if(juego.preguntaActual >= preguntas.length){


        terminarJuego();


    }else{


        mostrarPantalla("juego");


        cargarPregunta();


    }



});







function terminarJuego(){


    const descripcion =
    document.querySelector("#pantallaResultado .descripcion");



    descripcion.innerHTML = `

    <strong>${juego.puntuacion} / 10</strong>

    <br><br>

    ¡Gracias por participar!

    `;



    mostrarPantalla("resultado");


}







mostrarPantalla("inicio");



});