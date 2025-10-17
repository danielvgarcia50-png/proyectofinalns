class Bootloader extends Phaser.Scene {
    constructor() {
        super({ key: "Bootloader" });
    }

    preload() {
        console.log("soy preload");

        this.load.path = "./assets/";
        this.load.image("fondoInicio", "PantalladeinicioFondo.png");
        this.load.image("titulo", "Rise.png");
        this.load.atlas(
            'bannerStart',
            'Start_Banner_Atlas/Star_Banner.png',
            'Start_Banner_Atlas/Star_Banner.json'
        );
    }

    create() {
        console.log("Soy create");

        const eventos = Phaser.Input.Events;
        const centerX = 860;
        const bannerY = 750; // 👈 más abajo (antes era 600)

        // Fondo
        this.fondo = this.add.image(860, 455, 'fondoInicio').setOrigin(0.5);

        // Título
        this.titulo = this.add.image(1200, 140, 'titulo')
            .setOrigin(0.5)
            .setScale(4);

        // ==================================================
        // 📜 Obtener y ordenar los nombres de los frames
        // ==================================================
        let frameNames = this.textures.get('bannerStart').getFrameNames();
        console.log("Frames detectados:", frameNames);

        frameNames = frameNames.sort((a, b) => {
            const numA = parseInt(a.match(/\d+/));
            const numB = parseInt(b.match(/\d+/));
            return numA - numB;
        });

        // ==================================================
        // 🎬 Crear la animación
        // ==================================================
        this.anims.create({
            key: 'startBlink',
            frames: frameNames.map(name => ({
                key: 'bannerStart',
                frame: name
            })),
            frameRate: 8,
            repeat: -1
        });

        // ==================================================
        // 🟢 Crear el sprite animado
        // ==================================================
        this.bannerStart = this.add.sprite(centerX, bannerY, 'bannerStart', frameNames[0])
            .setInteractive()
            .setScale(2) // 👈 tamaño aumentado
            .play('startBlink');

        // ==================================================
        // 🖱️ Interacción
        // ==================================================
        this.bannerStart.on(eventos.POINTER_DOWN, () => {
            console.log("Click en banner!");
            this.scene.start('seleccion');
        });

        this.bannerStart.on(eventos.GAMEOBJECT_OVER, () => {
            this.bannerStart.setScale(3.2); // 👈 escala aumenta un poco al pasar el mouse
        });

        this.bannerStart.on(eventos.GAMEOBJECT_OUT, () => {
            this.bannerStart.setScale(3); // 👈 vuelve a la escala original
        });
    }
}

export default Bootloader;
