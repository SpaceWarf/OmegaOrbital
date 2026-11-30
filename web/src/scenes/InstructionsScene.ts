import Phaser from 'phaser';
import Config from '../data/Config';

/**
 * Instructions screen — ported from Instructions.java.
 * Multi-page tutorial with next/previous buttons.
 */
export default class InstructionsScene extends Phaser.Scene {
  private currentPage = 0;
  private totalPages = 3;

  create(): void {
    this.add.text(375, 50, 'Comment jouer', {
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.showPage(0);

    // Navigation
    this.prevBtn = this.add.text(100, Config.HEIGHT - 60, '< Précédent', {
      fontSize: '16px',
      color: '#aaaaaa',
      underline: true,
    }).setInteractive({ useHandCursor: true });
    this.prevBtn.on('pointerdown', () => this.prevPage());

    this.nextBtn = this.add.text(650, Config.HEIGHT - 60, 'Suivant >', {
      fontSize: '16px',
      color: '#88ff88',
      underline: true,
    }).setInteractive({ useHandCursor: true });
    this.nextBtn.on('pointerdown', () => this.nextPage());

    this.exitBtn = this.add.text(375, Config.HEIGHT - 120, 'Fermer', {
      fontSize: '16px',
      color: '#ff8888',
      underline: true,
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.exitBtn.on('pointerdown', () => this.scene.start(Config.SCENE_MENU));
  }

  private showPage(page: number): void {
    // Remove old content
    const pageGroup = this.add.group();

    const pages = [
      `Page 1 / ${this.totalPages}\n\n` +
      `W / ↑  — Poussée vers le haut\n` +
      `S / ↓  — Poussée vers le bas\n` +
      `A / ←  — Déplacer à gauche\n` +
      `D / →  — Déplacer à droite\n` +
      `Espace / Clic — Tirer des lasers\n` +
      `Échap  — Options`,
      `Page 2 / ${this.totalPages}\n\n` +
      `Construisez votre fusée dans le hangar.\n` +
      `Ajoutez des moteurs, des ailerons,\n` +
      `des réservoirs de carburant et des nez.\n\n` +
      `Le centre de masse et le centre de poussée\n` +
      `affectent la stabilité en vol.`,
      `Page 3 / ${this.totalPages}\n\n` +
      `Collectez les réservoirs de carburant.\n` +
      `Détruisez les astéroïdes et les ennemis.\n` +
      `Atteignez la plus grande altitude possible !\n\n` +
      `Les boucliers absorbent un coup.`,
    ];

    this.add.text(375, 120, pages[page], {
      fontSize: '16px',
      color: '#cccccc',
      align: 'center',
      wordWrap: { width: 550 },
    }).setOrigin(0.5);
  }

  private prevPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.showPage(this.currentPage);
      this.updateNav();
    }
  }

  private nextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.showPage(this.currentPage);
      this.updateNav();
    } else {
      // Last page: go to menu
      this.scene.start(Config.SCENE_MENU);
    }
  }

  private updateNav(): void {
    this.prevBtn.setStyle({
      color: this.currentPage > 0 ? '#aaaaaa' : '#444444',
      underline: this.currentPage > 0,
    });
    this.nextBtn.setStyle({
      color: this.currentPage < this.totalPages - 1 ? '#88ff88' : '#aaaaaa',
      underline: true,
    });
  }
}
