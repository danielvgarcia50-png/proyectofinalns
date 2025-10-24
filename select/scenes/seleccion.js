class Seleccion extends Phaser.Scene {
    constructor() {
        super({ key: 'seleccion' });
        
        // --- CONSTANTES DE COMBATE Y MOVIMIENTO ---
        this.PLAYER_SPEED = 200;
        this.ENEMY_SPEED = 100;
        this.CHASE_RANGE = 300;
        
        // --- CONSTANTES DE VIDA Y DAÑO ---
        this.PLAYER_MAX_HP = 10;
        this.PLAYER_ATTACK_DAMAGE = 1;
        
        this.ENEMY_MAX_HP = 6;
        this.ENEMY_ATTACK_DAMAGE = 1;
        this.ATTACK_COOLDOWN = 500;
    }

    preload() {
        // Establecer la ruta base
      // Alternativa: Si la anterior falla, prueba la ruta absoluta desde la raíz del servidor
        this.load.path = "/practicas/select/assets/";
        // IMAGENES
        this.load.image("Personaje", "PersonajeB.png"); 
        this.load.image("Fondo", "Fondo_Nivel_Uno.png"); // Fondo del mapa
        this.load.image("Casa", "Nivel_Uno.png");      // Casa superpuesta (la pared que da profundidad)
        this.load.image("Enemigo", "Slime.png"); 
        
        // Asumiendo que quieres un asset para el muro invisible (opcional)
        // this.load.image("Muro", "muro_invisible.png"); 
    }

    create() {

        console.log("peneeee");
        
        
        const gameWidth = this.sys.game.config.width;
        const gameHeight = this.sys.game.config.height;



        // 1. FONDO (La parte inferior del mapa)
        // La Casa tiene un tamaño de 1720x910, vamos a centrarla
        const casaX = gameWidth / 2;
        const casaY = gameHeight / 2;
        
        // 1a. Fondo del mapa (La capa más baja)
        this.add.image(casaX, casaY, 'Fondo').setOrigin(0.5); 

        // 2. JUGADOR
        this.player = this.physics.add.image(gameWidth / 4, casaY, 'Personaje')
            .setScale(2)
            .setData('hp', this.PLAYER_MAX_HP)
            .setData('isAttacking', false);

        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        
        // 3. ENEMIGOS (Mantener la lógica de combate)
        this.enemies = this.physics.add.group();
        
        const enemyPositions = [
            { x: gameWidth * 0.75, y: gameHeight * 0.3 },
            { x: gameWidth * 0.80, y: gameHeight * 0.5 },
            { x: gameWidth * 0.70, y: gameHeight * 0.7 }
        ];

        enemyPositions.forEach(pos => {
            this.enemies.create(pos.x, pos.y, 'Enemigo')
                .setScale(1.5)
                .setImmovable(false)
                .setData('hp', this.ENEMY_MAX_HP);
        });
        
        // =====================================================================
        // 4. COLISIONES Y PROFUNDIDAD DE LA CASA
        // =====================================================================
        
        // La imagen 'Casa' (Nivel_Uno.png) tiene dos funciones:
        // A. Una parte será la colisión (paredes).
        // B. Una parte será la superposición (techo/pared superior).

        // 4a. Crear la Capa de Colisión (Muros Invisibles)
        // Aquí debes definir las coordenadas de las paredes de la casa (el cuerpo)
        // Hacemos que el cuerpo de la casa sea INVISIBLE y SÓLIDO.
        
        // **IMPORTANTE**: Ajusta estas coordenadas (x, y, w, h) para que coincidan con las paredes de tu imagen 'Casa'.

        this.wallCollision = this.physics.add.staticSprite(casaX, casaY, 'Casa')
            .setVisible(false) // Hacemos la colisión invisible
            .setImmovable(true);

        // 4b. Ajustar el cuerpo de colisión para crear la "puerta"
        // Asumiendo que la casa está centrada, vamos a reducir el tamaño del cuerpo de colisión 
        // para dejar un hueco en la parte inferior que simule la puerta.
        
        // EJEMPLO de un cuerpo que cubre casi toda la casa (deja el área central libre)
        // NOTA: Esto es muy rudimentario. Lo ideal es usar un editor de tileset (Tiled)
        // o múltiples cuerpos estáticos para definir las paredes con precisión.
        
        // Para este ejemplo, solo definiremos un gran muro detrás del cual el jugador puede pasar.
        // Si tu casa es rectangular y la quieres en la parte derecha del mapa (como en la imagen):
        
        const wallX = gameWidth * 0.75; // Posición X de la casa
        const wallY = gameHeight / 2; // Posición Y de la casa
        const wallWidth = 500; // Ancho aproximado de la casa
        const wallHeight = 500; // Alto aproximado de la casa
        
        // Creamos la pared trasera para la ilusión de profundidad
        // El jugador NO PUEDE pasar por aquí.
        this.backWall = this.physics.add.staticSprite(wallX, wallY - 100, null) // Usamos null para que sea un objeto de colisión sin textura
            .setSize(wallWidth, 100) // Solo la parte superior de la casa (pared trasera)
            .setImmovable(true)
            .setVisible(false);
            
        // 4c. Colisión: Jugador contra Paredes (BackWall y el resto de la casa)
        this.physics.add.collider(this.player, this.backWall); 
        // Puedes agregar más objetos estáticos aquí (pared izquierda, derecha, etc.)
        
        // 5. IMAGEN DE SUPERPOSICIÓN (La pared que cubre al jugador)
        // Esto crea el efecto de que el jugador se mete "detrás" de la pared.
        this.houseOverlay = this.add.image(casaX, casaY, 'Casa') 
            .setOrigin(0.5)
            .setDepth(10); // Establecer una profundidad alta (Z-Index)
        
        // El jugador y los enemigos deben tener una profundidad menor (el valor por defecto es 0)

        // =====================================================================
        // 6. COLISIONES DE JUEGO (Combate)
        // =====================================================================
        
        this.physics.add.collider(this.player, this.enemies); // Colisión física (evita superposición)
        this.physics.add.overlap(this.player, this.enemies, this.handleEnemyDamagePlayer, null, this);
        
        
        // 7. ENTRADA Y HUD
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyZ = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
        this.playerHpText = this.add.text(10, 10, `HP: ${this.player.getData('hp')}`, { fontSize: '32px', fill: '#FF0' }).setScrollFactor(0); 
    }

    update() {
        // ... (Movimiento del jugador y ataque, código anterior) ...
        
        // 1. MOVIMIENTO DEL JUGADOR
        this.player.body.setVelocity(0);

        if (this.cursors.left.isDown) {
            this.player.body.setVelocityX(-this.PLAYER_SPEED);
        } else if (this.cursors.right.isDown) {
            this.player.body.setVelocityX(this.PLAYER_SPEED);
        }

        if (this.cursors.up.isDown) {
            this.player.body.setVelocityY(-this.PLAYER_SPEED);
        } else if (this.cursors.down.isDown) {
            this.player.body.setVelocityY(this.PLAYER_SPEED);
        }

        this.player.body.velocity.normalize().scale(this.PLAYER_SPEED);

        // 2. ATAQUE DEL JUGADOR
        if (Phaser.Input.Keyboard.JustDown(this.keyZ)) {
            this.handlePlayerAttack();
        }
        
        // 3. PROFUNDIDAD DINÁMICA (Asegura que la superposición funcione correctamente)
        // El Z-Index del jugador cambia dependiendo de su posición Y.
        // Si el jugador está por encima de cierta línea (ej: pared frontal de la casa), se renderiza delante.
        // Si está por debajo, se renderiza detrás.
        
        // Ajusta este valor 'depthLine' para que corresponda a la parte frontal de tu casa donde quieres
        // que el jugador se meta "detrás".
        const depthLine = this.sys.game.config.height / 2 + 100; // Ejemplo: 100px debajo del centro

        // Si la posición Y del jugador es menor (más arriba en la pantalla) que la línea de profundidad,
        // se establece una profundidad menor que la superposición (Z-Index < 10).
        if (this.player.y < depthLine) {
            this.player.setDepth(9); // Se renderiza DETRÁS de la superposición (10)
        } else {
            this.player.setDepth(11); // Se renderiza DELANTE de la superposición (10)
        }
        
        // 4. IA BÁSICA DE PERSECUCIÓN DE ENEMIGOS
        this.enemies.getChildren().forEach(enemy => {
            if (!enemy.active) return;
            
            const distance = Phaser.Math.Distance.Between(
                enemy.x, enemy.y, 
                this.player.x, this.player.y
            );

            if (distance < this.CHASE_RANGE) {
                this.physics.moveToObject(enemy, this.player, this.ENEMY_SPEED);
            } else {
                enemy.body.setVelocity(0);
            }
        });
    }

    // Funciones takeDamage, die, handleEnemyDamagePlayer, handlePlayerAttack (mantener las del código anterior)
    
    // ... Las funciones takeDamage, die, handleEnemyDamagePlayer y handlePlayerAttack son las mismas del paso anterior. ...
    
    // Función de daño genérica
    takeDamage(target, damage) {
        if (!target.active) return; 

        let currentHP = target.getData('hp');
        currentHP -= damage;
        target.setData('hp', currentHP);

        this.tweens.add({
            targets: target,
            alpha: 0.2,
            duration: 100,
            yoyo: true,
            repeat: 0,
            onComplete: () => { target.setAlpha(1); }
        });

        if (currentHP <= 0) {
            this.die(target);
        }
        
        if (target === this.player) {
            this.playerHpText.setText(`HP: ${currentHP}`);
        }
    }

    // Función de muerte
    die(target) {
        if (target === this.player) {
            target.disableBody(true, false);
            target.setTint(0xFF0000);
            this.add.text(this.player.x, this.player.y - 50, 'GAME OVER', { fontSize: '64px', fill: '#F00' });
            this.scene.pause();
        } 
        else {
            target.disableBody(true, true);
        }
    }

    // Lógica para el daño de los enemigos al tocar al jugador
    handleEnemyDamagePlayer(player, enemy) {
        // Solo aplica daño si el jugador no está en el medio de un I-Frame (invencibilidad)
        // NOTA: Para implementar I-Frames más robustos, necesitas un temporizador y una bandera.
        this.takeDamage(player, this.ENEMY_ATTACK_DAMAGE);
        
        // Empujar ligeramente al jugador
        const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, player.x, player.y);
        player.body.stop();
        player.body.velocity.x = Math.cos(angle) * 50;
        player.body.velocity.y = Math.sin(angle) * 50;
    }

    // Lógica para el daño del jugador a los enemigos (presionando Z)
    handlePlayerAttack() {
        if (this.player.getData('isAttacking')) {
            return;
        }

        this.player.setData('isAttacking', true);

        const attackRange = 50; // Rango de ataque

        this.enemies.getChildren().forEach(enemy => {
            const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
            
            if (distance < attackRange && enemy.active) {
                this.takeDamage(enemy, this.PLAYER_ATTACK_DAMAGE);
            }
        });

        this.time.delayedCall(this.ATTACK_COOLDOWN, () => {
            this.player.setData('isAttacking', false);
        }, [], this);
    }
}


export default Seleccion;
