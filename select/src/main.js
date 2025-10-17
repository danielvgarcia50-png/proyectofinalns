import Bootloader from "../scenes/Bootloader.js";
import seleccion from "../scenes/seleccion.js";

const config = {

    title: "Curso Phaser",      //Nombre del juego (opcional)
        url: "http://google.es",     //Dirección de la página del juego (opcional)
    version: "0.0.1",       //Versión alfanumérica (opcional)
        type: Phaser.AUTO,      //Tipo de renderizado (WEBGL, CANVAS, AUTO)
                        // AUTO: busca primero WEBGL y si no está disponible
    // eligirá CANVAS
    width: 1720,             //Ancho de pantalla del juego
    height: 910,                //Alto de pantalla del juego
         parent: "contenedor", //Nombre del id del elemento <div> en el index.html
                        // se refiere a dónde se pondrá el canvas o lienzo
    pixelArt: true,     //Diseño con pixeles definidos (no borrosos)
        backgroundColor: "#000000ff",     //Color de fondo del canvas ()
    scene: {},        //Configuración de la escena o mundos de phaser
    

    banner:{
    hidePhaser: true, //ocultar leyenda Phaser y versión
    text: "#fffb0fff", //cambiar color de texto
    background: [ //cambiar color de fondo:
        "#16a085", //cambiar color de barras 1
        "#2ecc71", //cambiar color de barras 2
        "#e74c3c", //cambiar color de barras 3
        "#000000"] //cambiar color de fondo del texto
    },
    physics: {
        default: 'arcade',
        arcade: {
        gravity: {
        y: 0
        },
        debug: true
        }
        },

    scene: [Bootloader, seleccion]   //Aquí irá la lista de scenas del juego

};

const game = new Phaser.Game(config);

