
/* =========================================
 interface群
 ========================================= */
interface GameState {
  update(): void;
  draw(): void;
}

// クリック状態
interface ClickAnywhere extends GameState {
  onClick(): void;
}

// ボタンクリック状態
interface ClickOnButton extends GameState {
  onClickAt(x: number, y: number): void;
}

abstract class StateBase implements GameState {
  protected gameManager: GameManager;
  constructor(gameManager: GameManager) {
    this.gameManager = gameManager;
  }
  abstract update(): void;
  abstract draw(): void;
}

interface Vector2 {
  x: number;
  y: number;
}

interface Shape {
  draw(ctx: CanvasRenderingContext2D): void;
}

/* =========================================
画像読み込み
 ========================================= */
// canvas要素とimg要素の挿入
function createHTML(app: HTMLElement | null) {
  console.log(`app = ${app}`);
  if (app instanceof HTMLDivElement) {
    app.insertAdjacentHTML('afterbegin', `
      <img id="rightgun" style="display: none" src="/right-gun.png" alt="rightgun-img" />
      <img id="frontgun" style="display: none" src="/front-gun.png" alt="frontgun-img" />
      <img id="leftgun" style="display: none" src="/left-gun.png" alt="leftgun-img" />
      <img id="apple" style= "display: none" src="/apple-1.png" alt="apple-img"/>
      <img id="bomp" style= "display: none" src="/bump.png" alt="bomp"/>
      <img id="orange" style= "display: none" src="/orange.png" alt="orange"/>
      <img id="hangry-bear" style= "display: none" src="/hangry-bear.png" alt="hangry-bear-img"/>
      <img id="apple-bear" style= "display: none" src="/apple-bear.png" alt="apple-bear-img"/>
      <img id="angry-bear" style= "display: none" src="/angry-bear.png" alt="angry-bear-img"/>
      <img id="background" style= "display: none" src="/background.jpeg" alt="background-img"/>
    `);
  }
}

// DOM操作（canvas要素とimg要素の挿入）
createHTML(document.getElementById('app') as HTMLElement);

/* =========================================
 Canvas レンダラー（描画の窓口）
 ========================================= */
abstract class CanvasRendererBase{
  protected canvasEl: HTMLCanvasElement;
  protected ctx: CanvasRenderingContext2D;
  constructor(canvasEl: HTMLCanvasElement, ctx: CanvasRenderingContext2D){
    this.canvasEl = canvasEl;
    this.ctx = ctx;
  }
  abstract clearAll(): void;
  abstract drawTextCenter(text: string, font: string, color: string, cx: number, cy: number): void;
  abstract drawTextLeft(text: string, font: string, color: string, x: number, y: number): void;
  
  getWidth(): number {
    return this.canvasEl.width;
  }
  getHeight(): number {
    return this.canvasEl.height;
  }
}

class CanvasRenderer extends CanvasRendererBase {
  clearAll(): void {
    this.ctx.clearRect(0, 0, this.canvasEl.width, this.canvasEl.height);
  }
  drawTextCenter(text: string, font: string, color: string, cx: number, cy: number): void {
    this.ctx.font = font;
    this.ctx.fillStyle = color;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(text, cx, cy);
  }
  drawTextLeft(text: string, font: string, color: string, x: number, y: number): void {
    this.ctx.font = font;
    this.ctx.fillStyle = color;
    this.ctx.textAlign = 'left';
    this.ctx.textBaseline = 'top';
    this.ctx.fillText(text, x, y);
  }
  getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }
}

/* =========================================
 HUD / UI マネージャ＋ボタン
 ========================================= */
class Button {
  private x: number;
  private y: number;
  private w: number;
  private h: number;
  private label: string;
  private id: string;
  constructor(x: number, y: number, w: number, h: number, label: string, id: string) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.label = label;
    this.id = id;
  }
  draw(renderer: CanvasRenderer): void {
    renderer.drawTextCenter(this.label, '16px sans-serif', 'rgb(0,0,0)', this.x + this.w / 2, this.y + this.h / 2);
  }
  hitTest(px: number, py: number): boolean {
    return (px >= this.x && px <= (this.x + this.w) && py >= this.y && py <= (this.y + this.h));
  }
  getId(): string { return this.id; }
}

class HudManager {
  protected renderer: CanvasRenderer;
  constructor(renderer: CanvasRenderer) { this.renderer = renderer; }

  drawBlockCount(remaining: number): void {
    const x = this.renderer.getWidth() - 40;
    const y = this.renderer.getHeight() - 25;
    this.renderer.drawTextCenter('Block:' + remaining, '12px sans-serif', 'rgb(0,0,0)', x, y);
  }

  drawTitleScreen(): void {
    this.renderer.drawTextCenter('AnimalFruitsCatch!', '28px sans-serif', 'rgb(0,0,0)', this.renderer.getWidth() / 2, this.renderer.getHeight() / 3);
    this.renderer.drawTextCenter('クリックしてスタート！', '18px sans-serif', 'rgb(0,0,0)', this.renderer.getWidth() / 2, this.renderer.getHeight() / 2);
  }

  drawSelectHeader(): void {
    this.renderer.drawTextCenter('難易度', '24px sans-serif', 'rgb(0,0,0)', this.renderer.getWidth() / 2, this.renderer.getHeight() / 5);
  }

  drawScore(score: number): void {
    this.renderer.drawTextLeft(`Score: ${score}`, '14px sans-serif', 'rgb(0,0,0)', 10, 10);
  }

  drawGameOver(score: number): void {
    this.renderer.drawTextCenter('Tiem Up!', '35px sans-serif', 'rgb(0,0,0)', this.renderer.getWidth() / 2, this.renderer.getHeight() / 2 - 60);
    this.renderer.drawTextCenter(`Score: ${score}`, '35px sans-serif', 'rgb(0,0,0)', this.renderer.getWidth() / 2, this.renderer.getHeight() / 2);
    this.renderer.drawTextCenter('クリックでタイトルへ', '16px sans-serif', 'rgb(0,0,0)', this.renderer.getWidth() / 2, this.renderer.getHeight() / 2 + 40);
  }

  drawClear(level: number): void {
     this.renderer.drawTextCenter('Clear!!', '28px sans-serif', 'rgb(0,0,0)', this.renderer.getWidth() / 2, this.renderer.getHeight() / 3);
    if (level === 3) {
      this.renderer.drawTextCenter('レベル3クリア！', '18px sans-serif', 'rgb(0,0,0)', this.renderer.getWidth() / 2, this.renderer.getHeight() / 2 - 20);
    } else {
      this.renderer.drawTextCenter('クリア！ 次に進むかタイトルに戻るか選んでください', '16px sans-serif', 'rgb(0,0,0)', this.renderer.getWidth() / 2, this.renderer.getHeight() / 2 - 20);
    }
  }
}

class UiManager {
  protected hud: HudManager;
  protected renderer: CanvasRenderer;
  protected buttons: Button[];
  constructor(renderer: CanvasRenderer) {
    this.renderer = renderer;
    this.hud = new HudManager(renderer);
    this.buttons = [];
  }
  clearButtons(): void { this.buttons = []; }
  addButton(btn: Button): void { this.buttons.push(btn); }
  drawButtons(): void {
    for (let i = 0; i < this.buttons.length; i++) {
      this.buttons[i].draw(this.renderer);
    }
  }
  getButtonHit(x: number, y: number): string {
    for (let i = 0; i < this.buttons.length; i++) {
      if (this.buttons[i].hitTest(x, y)) {
        return this.buttons[i].getId();
      }
    }
    return '';
  }
  // Title
  showTitle(): void {
    this.clearButtons();
    this.hud.drawTitleScreen();
  }
  // Select
  drawSelectHeader(): void {
    this.hud.drawSelectHeader();
  }

  showSelect(): void {
    this.clearButtons();
    this.hud.drawSelectHeader();
    const cx = this.renderer.getWidth() / 2;
    const startY = this.renderer.getHeight() / 3;
    const w = 140;
    const h = 40;
    const gap = 16;
    const b1 = new Button(cx - w / 2, startY + 0 * (h + gap), w, h, 'レベル1', 'level1');
    const b2 = new Button(cx - w / 2, startY + 1 * (h + gap), w, h, 'レベル2', 'level2');
    const b3 = new Button(cx - w / 2, startY + 2 * (h + gap), w, h, 'レベル3', 'level3');
    this.addButton(b1); this.addButton(b2); this.addButton(b3);
    const back = new Button(cx - w / 2, startY + 3 * (h + gap) + 10, w, h, 'タイトルに戻る', 'backTitle');
    this.addButton(back);
    this.drawButtons();
  }

  //スコア
  drawHudScore(score: number): void {
    this.hud.drawScore(score);
  }
  // TimeUp
  showTimeUp(score: number): void {
    this.clearButtons();
    this.hud.drawGameOver(score);
  }
  // Clear
  // 左：「タイトルに戻る」／右：「次に進む」（レベル1・2のみ）
  showClear(level: number): void {
    this.clearButtons();
    this.hud.drawClear(level);
    const cx = this.renderer.getWidth() / 2;
    const w = 160;
    const h = 40;
    const y = this.renderer.getHeight() / 2 + 20;
    const gapX = 20;
    // 左：「タイトルに戻る」
    const backX = cx - w - gapX / 2;
    const back = new Button(backX, y, w, h, 'タイトルに戻る', 'backTitle');
    this.addButton(back);
    // 右：「次に進む」
    if (level === 1 || level === 2) {
      const nextX = cx + gapX / 2;
      const next = new Button(nextX, y, w, h, '次に進む', 'nextLevel');
      this.addButton(next);
    }
    this.drawButtons();
  }
  drawHudBlockCount(remaining: number): void {
    this.hud.drawBlockCount(remaining);
  }
}

/* =========================================
 円
 ========================================= */
abstract class CircleBase implements Shape {
  protected center: Vector2;
  protected radius: number;
  protected color: string;

  constructor(x: number, y: number, r: number, color: string) {
    this.center = { x, y };
    this.radius = r;
    this.color = color;
  }

  getCenter(): Vector2 { return this.center; }
  getRadius(): number { return this.radius; }
  setCenter(center: Vector2): void { this.center = center; }
  setColor(color: string): void { this.color = color; }

  abstract draw(ctx: CanvasRenderingContext2D): void;
}


class FillCircle extends CircleBase {
  override draw(ctx: CanvasRenderingContext2D): void {
    ctx.beginPath();
    ctx.arc(this.center.x, this.center.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

class FillEllipse extends CircleBase {
  private ry: number;
 
  constructor(x: number, y: number, rx: number, ry: number, color: string){
  super(x, y, rx, color);
  this.ry = ry;
  }
  
  getCenter(): Vector2 {return this.center};
  setCenter(c: Vector2): void {this.center = c;}

  draw(ctx: CanvasRenderingContext2D): void{
    ctx.save();

    ctx.beginPath();
    ctx.ellipse(this.center.x, this.center.y, this.radius, this.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.restore();
  }
}

/* =========================================
 矩形
 ========================================= */
abstract class RectBase implements Shape {
  protected topLeft: Vector2;
  protected width: number;
  protected height: number;
  protected color: string;

  constructor(x: number, y: number, w: number, h: number, color: string) {
    this.topLeft = { x, y };
    this.width = w;
    this.height = h;
    this.color = color;
  }

  setColor(color: string): void { this.color = color; }
  getTopLeft(): Vector2 { return this.topLeft; }
  getWidth(): number { return this.width; }
  getHeight(): number { return this.height; }

  abstract draw(ctx: CanvasRenderingContext2D): void;
}

class FillRect extends RectBase {
  override draw(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.topLeft.x, this.topLeft.y, this.width, this.height);
  }
}

/* =========================================
 風船ボタン(レベル選択)
 ========================================= */
class BalloonButton {
  private balloon: Balloon;
  private level: number;
  private basePosition: Vector2;
  private currentOffset: Vector2 = {x: 0, y: 0};
  private phase: number =  Math.random() * Math.PI * 2;

  constructor(x: number, y: number, level: number){
    this.level = level;
    this.balloon = new Balloon(x, y, 30, 36, randomBalloonColor(), 'apple');
    this.basePosition = {x, y};
  }

  update(): void{
    this.phase += 0.012;

    //目標位置
    const target = {
      x: Math.sin(this.phase * 0.7) * 5, y: Math.sin(this.phase) * 10,
    };

    //補間
    const smooth = 0.08;
    this.currentOffset.x += (target.x - this.currentOffset.x) * smooth;
    this.currentOffset.y += (target.y - this.currentOffset.y) * smooth;
   
    const c = this.balloon.getCenter();
    c.x = this.basePosition.x + this.currentOffset.x;
    c.y = this.basePosition.y + this.currentOffset.y;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    this.balloon.draw(ctx);
    const c = this.balloon.getCenter(); //文字表示
    ctx.fillStyle = 'rgb(0, 0, 0)';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText(`Lv${this.level}`, c.x, c.y);
  }

  hitTest(x: number, y: number): boolean {
    const c = this.balloon.getCenter();
    const r = this.balloon.getRadius();
    const dx = x - c.x;
    const dy = y - c.y;
    return dx * dx + dy * dy <= r * r;
  }

  getLevel(): number {
    return this.level;
  }
}

/* =========================================
 ベルトコンベア
 ========================================= */
class BeltConveyor{
  private tiles: FillRect[] = [];
  private speed: number
  private tileWidth: number;
  private y: number;
  private scrollX = 0;

  constructor(y: number, canvasWidth: number, tileWidth: number, h: number, speed: number){
    this.y = y;
    this.tileWidth  = tileWidth;
    this.speed = speed;

    const count = Math.ceil(canvasWidth / tileWidth) + 1;
    for(let i = 0; i < count; i++){
      this.tiles.push(new FillRect(i * tileWidth, y, tileWidth, h, '#666'));
    }
  }

  getY(): number {
    return this.y;
  }

  getSpeed(): number {
    return this.speed;
  }

  getScrollX():number {
    return this.scrollX;
  }

  update(): void{
    this.scrollX -= this.speed;

    for(const tile of this.tiles){
      tile.getTopLeft().x -= this.speed;

      //画面の外に出たら、右へ戻す
      if(tile.getTopLeft().x + this.tileWidth < 0){
        tile.getTopLeft().x += this.tiles.length * this.tileWidth;
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for(const tile of this.tiles){
      tile.draw(ctx);
    }
  }
}

/* =========================================
 不透明
 ========================================= */
class Soap implements Shape {
  private center: Vector2;
  private rx: number;
  private ry: number;
  private color: string;

  constructor(x: number, y: number, rx: number, ry: number, color: string){
    this.center = {x,y};
    this.rx = rx;
    this.ry = ry;
    this.color = color;
  }

  getCenter(): Vector2 {return this.center;}

  draw(ctx: CanvasRenderingContext2D){
    ctx.save();
    ctx.translate(this.center.x, this.center.y);
    ctx.scale(1, this.ry / this.rx);

    const grad = ctx.createRadialGradient(
      -this.rx * 0.3, -this.rx * 0.3, this.rx * 0.2, 0, 0, this.rx
    );

    grad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    grad.addColorStop(0.4, this.color);
    grad.addColorStop(1, this.color.replace('0.6', '0.2'));

    ctx.beginPath();
    ctx.arc(0, 0, this.rx, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.restore();
  }
}

function randomBalloonColor(): string {
  const colors = [
    'rgba(255, 120, 120, 0.6)',
    'rgba(120, 180, 255, 0.6)',
    'rgba(255, 180, 255, 0.6)',
    'rgba(180, 255, 180, 0.6)',
    'rgba(255, 220, 120, 0.6)'
  ];
  return colors[Math.floor(Math.random() * colors.length)]
}

/* =========================================
 風船
 ========================================= */
type BalloonState = 'floating' | 'breaking';
type BalloonIn = 'apple' | 'bomp' | 'orange'; 

class Balloon {
  private balloon: Soap;
  private velocity: Vector2;
  private state: BalloonState = 'floating';
  private hitRadius: number = 20; //当たり判定
  private breaktime: number = 0;
  private readonly breakFrame = 30; //フレーム数
  private pieces: Piece[] = [];
  private innerAppleAlpha = 0.4; //林檎の透過率
  private content: BalloonIn;

  constructor(x: number, y: number, rx: number,ry: number, color: string, content: BalloonIn){
    this.balloon = new Soap(x, y, rx, ry, color);
    this.velocity = {x: Math.random() * 0.6 - 0.3, y: -0.4};
    this.content = content;
  }

  update(canvasWidth: number, speedRate: number = 1): void {
    if (this.state == 'floating') {
    const center = this.balloon.getCenter();

    center.x += this.velocity.x * speedRate; //x方向移動
    center.y += this.velocity.y * speedRate; //y方向移動

    const radius = 20;

    //横の壁に当たったら内側に弾む
    if(center.x - radius < 0 || center.x + radius > canvasWidth){
      this.velocity.x *= -1; //反射
    }
    return;
  }
    if(this.state == 'breaking') {
    this.breaktime++;
    this.pieces.forEach(p => p.update());
    this.pieces = this.pieces.filter(p => !p.isDead());
  }
  
  }

  draw(ctx: CanvasRenderingContext2D){
    if(this.state === 'floating'){
      //林檎
      ctx.save();
      ctx.globalAlpha = this.innerAppleAlpha;
      const c = this.balloon.getCenter();

      if(this.content == 'apple') {
         ctx.drawImage((document.getElementById('apple') as HTMLImageElement), c.x - 16, c.y - 16, 34, 34);
      } else if(this.content == 'orange') {
        ctx.drawImage(document.getElementById('orange') as HTMLImageElement, c.x - 16, c.y - 16, 34, 34);
      }else{
         ctx.drawImage((document.getElementById('bomp') as HTMLImageElement), c.x - 16, c.y - 16, 34, 34);

      }
     
      ctx.restore();

      this.balloon.draw(ctx); //風船
      return;
    } 

    if(this.state == 'breaking') {
      const t = this.breaktime / this.breakFrame;
      const scale = 1 - t; // 縮む
      const alpha = 1 - t; //透明

      ctx.save();
      ctx.globalAlpha = alpha;

      const c = this.balloon.getCenter();
      ctx.translate(c.x, c.y);
      ctx.scale(scale, scale);
      ctx.translate(-c.x, -c.y);

      this.balloon.draw(ctx);
      ctx.restore();
      this.pieces.forEach(p => p.draw(ctx));
    }
  }

  isOutFromTop(): boolean{
    return this.balloon.getCenter().y + 30 < 0;
  }

  
  getCenter(): Vector2 {
    return this.balloon.getCenter();
  }

  getRadius(): number {
    return this.hitRadius;
  }

  break(hitX: number, hitY: number, appleImage: HTMLImageElement, bompImage: HTMLImageElement): Fruits | Bomp | null {
    if(this.state != 'floating') return null;
    this.state = 'breaking';
    this.breaktime = 0;
    
    let dropped: Fruits | Bomp | null = null;

    //林檎を生成
    if(this.content == 'apple') {
      const apple = new Fruits(this.balloon.getCenter().x, this.balloon.getCenter().y, 34, appleImage, 'apple');
      apple.setFalling();//林檎落下
      dropped = apple;
    }

    if(this.content == 'orange') {
      const orange = new Fruits(this.balloon.getCenter().x, this.balloon.getCenter().y, 34, document.getElementById('orange') as HTMLImageElement, 'orange');
      orange.setFalling();
      dropped = orange;
    }

    if(this.content == 'bomp') {
      dropped = new Bomp(this.balloon.getCenter().x, this.balloon.getCenter().y, 34, bompImage);
    }
  
    //風船の色
    const color = 'rgba(255,255,255,0.7)';

    for(let i = 0; i < 20; i++) {
      const r = Math.random();
       let shape: Shape;

       if(r < 0.4) {
        shape = new FillCircle(
        hitX, hitY,  2 + Math.random() * 2, color);
       } else if(r < 0.7) {
        shape = new FillEllipse(
          hitX, hitY, 3 + Math.random() * 3, 2 + Math.random() * 2, color
        );
       }else {
        shape = new FillRect(
          hitX, hitY, 3 + Math.random() * 4, 2 + Math.random() * 3, color
        );
       }

       this.pieces.push(new Piece(shape));
    }
    return dropped;
  }

  isBroken(): boolean {
    return this.state === 'breaking';
  }

  isBreakFinished(): boolean {
    return this.breaktime >= this.breakFrame;
  }
}

/* =========================================
 破片
 ========================================= */
 class Piece {
  private shape: Shape;
  private velocity: Vector2;
  private life: number;

  constructor(shape: Shape, speedRange: [number, number] = [2,6], lifeRange: [number, number] = [30, 50]) {
    this.shape = shape;

    const angle = Math.random() * Math.PI * 2;
    const speed = speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]);

    this.velocity = {
      x: Math.cos(angle) * speed,
      y: Math.sin(angle) * speed
    };

    this.life = lifeRange[0] + Math.random() * (lifeRange[1] - lifeRange[0]);
  }

  update(): void {
    if('getCenter' in this.shape) {
      const center = (this.shape as any).getCenter();
      center.x += this.velocity.x;
      center.y += this.velocity.y;
    }else if ('getTopLeft' in this.shape) {
      const p = (this.shape as any).getTopLeft();
      p.x += this.velocity.x;
      p.y += this.velocity.y;
    }

    this.velocity.y += 0.05; //重力
    this.life--;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.life <= 0) return;

    ctx.save();
    ctx.globalAlpha = this.life / 50;
    this.shape.draw(ctx);
    ctx.restore();
  }

  isDead(): boolean {
    return this.life <= 0;
 }
 }
 /* =========================================
 林檎
 ========================================= */
 
type AppleState = 'inBalloon' | 'falling' | 'onFirstBelt' | 'onSecondBelt' | 'toBear';
type FruitsType = 'apple' | 'orange';

 class Fruits {
  private type: FruitsType;
  private position: Vector2;
  private velocity: Vector2 = {x: 0, y: 0};
  private beltOfX: number = 0;
  private state: AppleState = 'inBalloon';
  private size: number;
  private image: HTMLImageElement;

  constructor(x: number, y: number, size: number, image: HTMLImageElement, type: FruitsType){
    this.position = {x, y};
    this.size = size;
    this.image = image;
    this.type = type;
  }

  getType(): FruitsType {
    return this.type;
  }

  setState(state: AppleState) {
    this.state = state;
  }

  setPosition(p: Vector2) {
    this.position = {x: p.x, y: p.y};
  }

  setFalling(): void {
    this.state = 'falling';
    this.velocity = {x: 0, y: 0.5}; //初速 
  }

  isOutOfScreen(conveyor: BeltConveyor): boolean {
    if(this.state != 'onFirstBelt') return false;
    return this.beltOfX + conveyor.getScrollX() <-this.size ;
  }

  getState(): AppleState {
    return this.state;
  }

  isOnSecondBelt(): boolean {
    return this.state == 'onSecondBelt';
  }

  update(first: BeltConveyor, second: BeltConveyor, bearX: number): void {
    if(this.state == 'falling') {
      this.velocity.y += 0.4;
      this.position.y += this.velocity.y;

      //ベルトコンベア到達判定
      if(this.position.y + this.size / 2 >= first.getY()){
        this.position.y = first.getY() - this.size / 2;
        this.velocity.y = 0;

        this.beltOfX = this.position.x - first.getScrollX(); //ベルト基準の相対位置
        this.state = 'onFirstBelt';
      }
    }
    
    //下のベルトコンベア
    if(this.state =='onFirstBelt') {
      const drawX = this.beltOfX + first.getScrollX();
      //左端に来たら上ベルトへ
      if(drawX < -this.size) {
        this.state =  'onSecondBelt';
        this.position.y = second.getY() -this.size / 2;

        this.beltOfX = 480 - second.getScrollX() + this.size;
      }
    }

    //上ベルト
    if(this.state == 'onSecondBelt') {
      const drawX = this.beltOfX + second.getScrollX();

      //くまの位置に到達
      if(drawX > bearX - this.size / 2 && drawX < bearX + this.size / 2) {
        this.state = 'toBear';
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, conveyor: BeltConveyor): void{
    if(!this.image.complete) return;
     if(this.state == 'toBear') return;
    
    let drawX = this.position.x;

    if(this.state == 'onFirstBelt' || this.state == 'onSecondBelt') {
      drawX = this.beltOfX + conveyor.getScrollX();
    }

    ctx.drawImage(this.image, drawX - this.size / 2, this.position.y - this.size / 2, this.size, this.size);
  }
 }

 /* =========================================
 爆弾
 ========================================= */
 type BompState = 'falling' | 'onBelt' | 'exploding' | 'dead';

 class Bomp {
  private position: Vector2;
  private velocity: Vector2 = { x: 0, y: 0};
  private size: number;
  private image: HTMLImageElement;
  private state: BompState = 'falling';
  private beltOfX = 0;
  private explodTimer = 0;
  private readonly explodFrame = 60;
  private explodPieces: Piece[] =[];
  private exploded = false;
  private timePenaltyApplied = false;
  
  constructor(x: number, y: number, size: number, image: HTMLImageElement){
    this.position = {x, y};
    this.size = size;
    this.image = image;
    this.velocity.y = 0.5;
  }

  hasJustExploded(): boolean {
    return this.state == 'exploding' && this.exploded;
  }

  shouldApplyTimePenalty(): boolean {
    if(this.state == 'exploding' && this.exploded && !this.timePenaltyApplied) {
      this.timePenaltyApplied = true;
      return true;
    }
    return false;
  }

  private spawnExplosion(): void {
    const c = this.position;
    const colors = ['rgba(255, 120, 0, 0.9)', 'rgba(255, 200, 0, 0.8)', 'rgba(255, 80, 0, 0.7)'];

    for (let i = 0; i < 40; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      let shape: Shape;

      if(Math.random() < 0.5) {
        shape = new FillCircle(c.x, c.y, 2 + Math.random() * 4, color);
      } else {
        shape = new FillRect(c.x, c.y, 2 + Math.random() * 4, 2 + Math.random() * 4, color);
      }
      this.explodPieces.push(new Piece(shape, [4, 10], [20, 40]));
    }
  } 

  update(conveyor: BeltConveyor) : void {
    if(this.state == 'falling') {
      this.velocity.y += 0.4;
      this.position.y += this.velocity.y;
      
      //ベルト到達
      if(this.position.y + this.size / 2 >= conveyor.getY()) {
        this.position.y = conveyor.getY() - this.size / 2;
        this.velocity.y = 0;
        this.beltOfX = this.position.x - conveyor.getScrollX();
        this.state = 'onBelt';
      }
    }

    if(this.state == 'onBelt') {
      this.explodTimer ++;
      if(this.explodTimer >= this.explodFrame) {
        this.state = 'exploding';
      }
    }

    //爆発開始
    if(this.state == 'exploding' && !this.exploded) {
      this.exploded = true;
      this.spawnExplosion();
    }

    //爆発破片
    if(this.exploded) {
      this.explodPieces.forEach(p => p.update());
      this.explodPieces = this.explodPieces.filter(p => !p.isDead());
      if(this.explodPieces.length == 0) {
        this.state = 'dead';
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, conveyor: BeltConveyor): void {
    if(this.state == 'dead') return;

      let drawX = this.position.x;
      if(this.state != 'falling'){
        drawX = this.beltOfX + conveyor.getScrollX();
      }
    
      if(this.state == 'exploding') {
        this.explodPieces.forEach(p => p.draw(ctx));
        return;
      }

     ctx.drawImage(this.image, drawX - this.size / 2, this.position.y - this.size / 2, this.size, this.size);
  }

     isDead(): boolean {
      return this.state == 'dead';
     }

     isExploding(): boolean {
      return this.state == 'exploding';
     }

     getCenter(): Vector2 {
      return this.position;
     }

 }

/* =========================================
 銃
 ========================================= */
 class Gun implements Shape {
  private position: Vector2;
  private targetX: number; //目標位置
  private h: number;
  private images: {left: HTMLImageElement; front: HTMLImageElement; right: HTMLImageElement};
  private canvasWidth = 0;

  constructor(x:number, y: number, h: number, images: {left: HTMLImageElement, front: HTMLImageElement, right: HTMLImageElement}){
    this.position = {x, y};
    this.targetX = x;
    this.h = h;
    this.images = images;
  }

  moveX(dx: number): void{
    this.targetX += dx;
  }

 private calc(canvasWidth: number): number {
  const centerX = canvasWidth / 2;
  const dx = this. position.x - centerX;
  const t = dx / centerX;
  const max = Math.PI / 3;
  return t * max;
 } 

 private getImage(view: number): HTMLImageElement {
  const theta = Math.PI / 12;
  if(view > theta) return this.images.right;
  if(view < -theta) return this.images.left;
  return this.images.front;
 }

 setCanvasWidth(w: number) {
  this.canvasWidth = w;
 }

//銃から弾
 shot(): Bullet {
  const view = this.calc(this.canvasWidth);

  return new Bullet(
    this.position.x, this.position.y - this.h / 2, 5, '#222', view, 8
  );
 }

 update(): void {
  const smoothing = 0.15;;
  this.position.x += (this.targetX - this.position.x) * smoothing;
 }

  draw(ctx: CanvasRenderingContext2D): void{
    const view = this.calc(this.canvasWidth);
    const image = this.getImage(view);
    if(!image.complete) return;

    const aspect = image.width / image.height;

    //正面の大きさ調整
    let scalew = 1;
    let scaleh = 1;
    if(image == this.images.front) {
      scalew = 1.3;
      scaleh = 1.15;
    }

    const drawW = this.h *  aspect * scalew;
    const drawH = this.h * scaleh;

    ctx.save();
    ctx.translate(this.position.x, this.position.y);
    ctx.rotate(view);
    ctx.drawImage(image, -drawW/ 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }
}

/* =========================================
 矢印キー対応
 ========================================= */
const keys: Record<string, boolean> = {};

window.addEventListener('keydown', e =>{
  keys[e.key] = true;
});

window.addEventListener('keyup', e => {
  keys[e.key] = false;
})

/* =========================================
 弾
 ========================================= */
class Bullet extends FillCircle{
  private velocity: Vector2;
  private alive: boolean = true;

  constructor(x: number, y: number, r: number, color: string, angle: number, speed: number){
    super(x, y, r, color);

    //発射方向
    this.velocity = {
      x: Math.sin(angle) * speed,
      y: -Math.cos(angle) * speed
    };
  }

  update(): void {
    if(!this.alive) return;
    
    this.center.x += this.velocity.x;
    this.center.y += this.velocity.y;
  }

  isAlive(): boolean {
    return this.alive;
  }

  destroy(): void {
    this.alive = false;
  }

  isOutOfScreen(width: number, height: number): boolean {
    return (
      this.center.x < -this.radius ||
      this.center.x > width + this.radius || 
      this.center.y < -this.radius ||
      this.center.y > height + this.radius
    );
  }
}

/* =========================================
 くま
 ========================================= */
class Bear {
  private position: Vector2;
  private size: number;
  private hangryImage: HTMLImageElement;
  private appleImage: HTMLImageElement;
  private angryImage: HTMLImageElement;
  private currentImage: HTMLImageElement;
  private lastApple: number = 0;
  private readonly hangryLimit = 3000;

  constructor(x: number, y: number, size: number, hangryImage: HTMLImageElement, appleImage: HTMLImageElement, angryImage: HTMLImageElement){
    this.position = {x, y};
    this.size = size;
    this.hangryImage = hangryImage;
    this.appleImage = appleImage;
    this.angryImage = angryImage;
    this.currentImage = hangryImage;
    this.lastApple = performance.now();
  }

  onReceived(): void {
    this.lastApple = performance.now();
    this.currentImage = this.appleImage;
  }

  onReceivedOrange(): void {
    this.currentImage = this.angryImage;
  }

  update(): void {
    const now = performance.now();
    if(this.currentImage != this.angryImage && now - this.lastApple >= this.hangryLimit) {
      this.currentImage = this.hangryImage;
    }
  }

  draw(ctx: CanvasRenderingContext2D, conveyor: BeltConveyor): void {
    if(!this.currentImage.complete) return;

    //ベルトの上に位置
    const drawX = this.position.x;
    const drawY = conveyor.getY() - this.size / 2;

    //画像サイズ
    let scale = 1.0;
    let offsetY = 0;
    if(this.currentImage == this.appleImage) {
      scale = 0.75;
      offsetY = 6;
    }
    const drawSize = this.size * scale;

    ctx.drawImage(this.currentImage, drawX - drawSize / 2, drawY - drawSize / 2 + offsetY, drawSize, drawSize);
  }
}

/* =========================================
 時間制限（太陽）
 ========================================= */
class Sun {
  private x: number;
  private y: number;
  private radius: number;
  private speed: number;
  private baseY: number;
  private radiusX: number;
  private radiusY: number;
  private centerX: number;
  private t : number;

  constructor(canvasWidth: number) {
    this.radius = 40;
    this.centerX = canvasWidth / 2; //画面の中央
    this.baseY = 300; //地平線
    this.radiusX = canvasWidth /2 + this.radius;
    this.radiusY = 200;
    this.x = canvasWidth + this.radius;
    this.y = this.baseY;
    this.speed = 0.0006; //制限時間
    this.t = 0;
  }

  getTimeRatio(): number {
    return this.t;
  }

  reduceTime(amount: number) : void {
    this.t += amount;
    if(this.t > 1) this.t = 1;
    this.calcPosition();
  }

  private calcPosition(): void {
    const theta = Math.PI * this.t;
    this.x = this.centerX + Math.cos(theta) * this.radiusX;
    this.y = this.baseY - Math.sin(theta) * this.radiusY;
  }

  update(): void {
    this.t += this.speed;
    if(this.t > 1) this.t = 1;

    this.calcPosition();
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    const grad = ctx.createRadialGradient(this.x, this.y, this.radius * 0.2, this.x, this.y, this.radius);
    grad.addColorStop(1, 'rgba(255, 220, 120, 1.0)');
    grad.addColorStop(0.4, 'rgba(255, 180, 60, 0.9)');
    grad.addColorStop(0, 'rgba(255, 140, 0, 0.7)');
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  isTimeOver(): boolean {
    return this.t >= 1;
  }
}

//背景
class Background {
  private image: HTMLImageElement;

  constructor(img: HTMLImageElement) {
    this.image = img;
  }

  draw(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    if(!this.image.complete) return;

    ctx.drawImage(this.image, 0, 0, width, height);
  }
}

/* =========================================
 ゲーム本体
 ========================================= */
class AnimalFruitsGame {
  private renderer: CanvasRenderer;
  private balloons: Balloon[] = [];
  private apples: Fruits[] = [];
  private bomps: Bomp[] = [];
  private bullets: Bullet[] = [];
  private belts: BeltConveyor[];
  private firstconveyor: BeltConveyor;
  private secondconveyor: BeltConveyor;
  private gun: Gun;
  private canShoot = true;
  private appleImage: HTMLImageElement;
  private bompImage: HTMLImageElement;
  private bear: Bear;
  private bearX = 240;
  private sun: Sun;
  private timeOver = false;
  private startTime: number;
  private score: number = 0;
  private balloonSpeedRate: number;

  constructor(renderer: CanvasRenderer, level: number) {
    this.renderer = renderer;
    this.firstconveyor = new BeltConveyor(350, 480, 60, 30, 1.5);
    this.secondconveyor = new BeltConveyor(100, 480, 40, 20, 1.0);
    this.belts = [this.firstconveyor, this.secondconveyor]
    this.appleImage = document.getElementById('apple') as HTMLImageElement;
    this.bompImage = document.getElementById('bomp') as HTMLImageElement;
    this.sun = new Sun(this.renderer.getWidth());
    this.startTime = performance.now();
    this.balloonSpeedRate = {
      1: 1.0, 2: 1.3, 3: 1.6,
    }[level]?? 1.0;
   
    for(let i = 0; i < 8; i++){
      const x = Math.random() * this.renderer.getWidth();
      const y = this.renderer.getHeight() + Math.random() * 100;
      const r = Math.random();
      let content: BalloonIn;
      if(r < 0.15) content = 'bomp';
      else if(r < 0.45) content = 'orange';
      else content = 'apple';

      const bal = new Balloon(x, y, 30, 36, randomBalloonColor(), content);
      this.balloons.push(bal);
     }

    const rightgunImg = document.getElementById('rightgun') as HTMLImageElement;
    const frontgunImg = document.getElementById('frontgun') as HTMLImageElement;
    const leftgunImg = document.getElementById('leftgun') as HTMLImageElement;
     
    this.gun = new Gun(renderer.getWidth() / 2 -25, renderer.getHeight() - 100, 90, {left: leftgunImg, front: frontgunImg, right: rightgunImg});
    this.gun.setCanvasWidth(renderer.getWidth());
  
    const hangrybear = document.getElementById('hangry-bear') as HTMLImageElement;
    const applebear = document.getElementById('apple-bear') as HTMLImageElement;
    const angrybear = document.getElementById('angry-bear') as HTMLImageElement;

    this.bear = new Bear(240, 0, 78, hangrybear, applebear, angrybear);
  }

  private spawnBalloon(): void {
    const x = Math.random() * this.renderer.getWidth();
    const y = this.renderer.getHeight() + 30;
    const r = Math.random();
    let content: BalloonIn;

    if(r < 0.15) content = 'bomp';
    else if(r < 0.45) content = 'orange';
    else content = 'apple';
    const bal = new Balloon(x, y, 30, 36, randomBalloonColor(), content);
    this.balloons.push(bal);
  }

  private hitCircle(): void {
    for(const bullet of this.bullets){
      if(!bullet.isAlive()) continue;
      for(const balloon of this.balloons){
        if(balloon.isBroken()) continue;

         const dx = bullet.getCenter().x - balloon.getCenter().x;
         const dy = bullet.getCenter().y - balloon.getCenter().y;
         const r = bullet.getRadius() + balloon.getRadius();

         if(dx * dx + dy * dy <= r * r) {
          const hit =  bullet.getCenter();

          const item = balloon.break(hit.x, hit.y, this.appleImage, this.bompImage); 
          if(item instanceof Fruits) {
            this.apples.push(item);
          } else if (item instanceof Bomp) {
            this.bomps.push(item);
          }
          bullet.destroy();
          break;
         }
      }
    }
}

  isTimeOver(): boolean {
    return this.timeOver;
  }

  drawTimeOverlay(ctx: CanvasRenderingContext2D, w: number, h: number) :void {
    const t = this.sun.getTimeRatio();
    let alpha: number;

    if(t < 0.3) {
      const s = t / 0.2;
      alpha = 0.6 * (1 - s);
    } else if (t < 0.7) {
      alpha = 0;
    } else {
      const s = (t - 0.75)  / 0.25;
      alpha = 0.6 * s;
    }
    ctx.save();
    ctx.fillStyle = `rgba(0, 40, 100, ${alpha})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  addScore(v: number): void {
    this.score += v;
    if(this.score < 0) this.score = 0;
  }

  getScore(): number{
    return this.score;
  }

  update(): void{
    this.handleInput();

    //時間判定
    this.sun.update();
    if(this.sun.isTimeOver()) {
      this.timeOver = true;
    }

    //銃の更新
    this.gun.update();

    //弾の更新
    this.bullets.forEach(b => b.update());
    //画面外の弾と消滅する弾の削除
    this.bullets = this.bullets.filter(
      b => b.isAlive() && !b. isOutOfScreen(this.renderer.getWidth(), this.renderer.getHeight())
    );
    
    //風船の更新
    const elapsed = performance.now() - this.startTime;
    const startBoost  = elapsed < 2000 ? 1 + (1 - elapsed / 2000) : 1;
    const totalSpeedRate = startBoost * this.balloonSpeedRate;

    this.balloons.forEach(b => b.update(this.renderer.getWidth(), totalSpeedRate));

    //hit判定
    this.hitCircle();
   
    //風船が割れる
    this.balloons = this.balloons.filter(b => !(b.isBroken() && b.isBreakFinished()) && !b.isOutFromTop());

    //追加の生成
    while (this.balloons.length < 8){
        this.spawnBalloon();
    }
      this.belts.forEach(b => b.update());

      //林檎の更新
      this.apples.forEach(a => {
        const prev = a.getState();
        a.update(this.firstconveyor, this.secondconveyor, this.bearX);

        if(prev !== 'toBear' && a.getState() == 'toBear') {
          if(a.getType() == 'apple') {
            this.addScore(10);
            this.bear.onReceived();
          }else {
            this.addScore(-5);
            this.bear.onReceivedOrange();
          }
        }
      });

      //爆弾
    this.bomps.forEach(b => {
     b.update(this.firstconveyor);

     if (b.shouldApplyTimePenalty()) {
       this.sun.reduceTime(0.04); // 時間を減らす
      }
     });

    this.bomps = this.bomps.filter(b => !b.isDead());   
      //くま
      this.bear.update();
  }
  

  draw(): void{
  const ctx = this.renderer.getContext();

   this.drawTimeOverlay(ctx, this.renderer.getWidth(), this.renderer.getHeight()); //時間レイヤー

   this.sun.draw(ctx);//太陽

   this.belts.forEach(b => b.draw(ctx));
    this.balloons.forEach(b => {
      b.draw(ctx);
    });
    this.apples.forEach(a => {
      if(a.isOnSecondBelt()) {
        a.draw(ctx, this.secondconveyor);
      } else {
        a.draw(ctx, this.firstconveyor);
      }});
    this.bomps.forEach(b => b.draw(ctx, this.firstconveyor));
    this.bullets.forEach(b => b.draw(ctx));
    this.gun.draw(ctx);
    this.bear.draw(ctx, this.secondconveyor);
  }
  
  handleInput(): void{
      const movespeed = 3;

      if(keys['ArrowLeft']) {
        this.gun.moveX(-movespeed);
      }
      if(keys['ArrowRight']){
        this.gun.moveX(movespeed);
      }
     
      //発射
      if(keys[' '] && this.canShoot) {
        this.bullets.push(this.gun.shot());
        this.canShoot = false;
      }
      if(!keys[' ']) {
        this.canShoot = true;
      }
    }
    
  }

  /* ======================================= ==
 具体状態クラス（Title / Select / Playing / Clear / GameOver）
 ========================================= */
class TitleState extends StateBase implements ClickAnywhere {
  constructor(gameManager: GameManager) {
    super(gameManager);
  }
  update(): void{};
  draw(): void{
    this.gameManager.getUi().showTitle();
  }
  onClick(): void {
    this.gameManager.setState(new SelectState(this.gameManager));
  }
}

class SelectState extends StateBase implements ClickOnButton {
  private levelBalloons: BalloonButton[] = [];
 
  constructor(gameManager: GameManager) {
    super(gameManager);
    const cx = gameManager.getRenderer().getWidth() / 2;
    const y = gameManager.getRenderer().getHeight() / 2;

    this.levelBalloons = [new BalloonButton(cx - 80, y, 1), new BalloonButton(cx, y, 2), new BalloonButton(cx + 80, y, 3)]
  }

  update(): void{
    this.levelBalloons.forEach(b => b.update());
  };

  draw(): void{
    this.gameManager.getUi().drawSelectHeader();
    const ctx = this.gameManager.getRenderer().getContext();
    this.levelBalloons.forEach(b => b.draw(ctx));
  }

   onClickAt(x: number, y: number): void {
    for (const b of this.levelBalloons){
      if(b.hitTest(x, y)) {
        this.gameManager.setState(new PlayingState(this.gameManager, b.getLevel()));
        return;
      }
    }
  }
}

class PlayingState extends StateBase {
  private game: AnimalFruitsGame;
 
  constructor(gameManager: GameManager, level: number){
    super(gameManager);
    this.game = new AnimalFruitsGame(gameManager.getRenderer(), level)
  }

  
  update(): void {
    this.game.update();
    if(this.game.isTimeOver()) {
      const score = this.game.getScore();
      this.gameManager.setState(new TimeUpState(this.gameManager, score))
    }
  }

  draw(): void {
    this.game.draw();
    this.gameManager.getUi().drawHudScore(this.game.getScore());
  }
}

class TimeUpState extends StateBase implements ClickAnywhere {
  private finalScore: number;

  constructor(gameManager: GameManager, finalScore: number) {
    super(gameManager);
    this.finalScore = finalScore;
  }
  update(): void {}
  draw(): void { 
    this.gameManager.getUi().showTimeUp(this.finalScore); 
  }
  onClick(): void { this.gameManager.setState(new TitleState(this.gameManager)); }
}

/* =========================================
 GameManager
 ========================================= */
class GameManager{
  private renderer: CanvasRenderer;
  private state: GameState;
  private ui: UiManager;
  private background: Background;

  constructor(canvasEl: HTMLCanvasElement){
     const ctx = canvasEl.getContext('2d')!;
     this.renderer = new CanvasRenderer(canvasEl, ctx);
     this.ui = new UiManager(this.renderer)
     this.state = new TitleState(this);
     const bgImg = document.getElementById('background') as HTMLImageElement;
     this.background = new Background(bgImg);

     canvasEl.addEventListener('click', e => {
      const rect = canvasEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if('onClick' in this.state) {
        (this.state as ClickAnywhere).onClick();
      }
      if('onClickAt' in this.state) {
        (this.state as ClickOnButton).onClickAt(x, y);
      }
     });
       }

  getUi(): UiManager {
    return this.ui;
  }

  getRenderer(): CanvasRenderer {
    return this.renderer;
  }

  setState(state: GameState): void{
    this.state = state;
  }

  start(): void { 
    this.loop();
   }

   drawBackground(): void {
    const ctx = this.renderer.getContext();
    this.background.draw(ctx, this.renderer.getWidth(), this.renderer.getHeight());
   }

  private loop = (): void => {
    this.renderer.clearAll();
    this.drawBackground();
    this.state.update();
    this.state.draw();

    requestAnimationFrame(this.loop); // アロー関数（元ファイル準拠）
  };
}
/* =========================================
 エントリポイント（canvas準備 → GameManager起動）
 ========================================= */
function boot(): void {
  const app = document.getElementById('app') as HTMLElement;
  app.insertAdjacentHTML('afterbegin', `<canvas id="canvas" style="border: solid" width="480" height="480"></canvas>`);
  const canvasEl = document.getElementById('canvas') as HTMLCanvasElement;
  const manager = new GameManager(canvasEl);
  manager.start();
}
boot();