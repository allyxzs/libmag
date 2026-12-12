"""Create small, reproducible interface preview images for README documentation."""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import math

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'assets'/'previews'
OUT.mkdir(parents=True,exist_ok=True)
SANS='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
SANS_B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
SERIF='/usr/share/fonts/truetype/artifacts/newsreader/Newsreader_400Regular.ttf'

def font(path,size):
    try:return ImageFont.truetype(path,size)
    except:return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',size)

def label(d,xy,text,size=12,color='#555b53',bold=False,serif=False):
    d.text(xy,text,font=font(SERIF if serif else (SANS_B if bold else SANS),size),fill=color)

def rr(d,box,r,fill,outline=None,width=1): d.rounded_rectangle(box,radius=r,fill=fill,outline=outline,width=width)

def frame(mode='home',mobile=False):
    W,H=(390,1350) if mobile else (1440,1000)
    im=Image.new('RGB',(W,H),'#f5f4ef');d=ImageDraw.Draw(im)
    if mobile:
        d.rectangle((0,0,W,58),fill='#faf9f5');label(d,(16,20),'☰',16,'#596358');label(d,(57,22),'Biblioteca   /   '+('Busca' if mode=='search' else 'Minha estante'),10,'#858980');label(d,(333,18),'◐',17,'#6b746b')
        x,y=16,77
        label(d,(x,y),'SÁBADO, 12 DE DEZEMBRO',8,'#a0a196',True);label(d,(x,y+18),'Sua estante,',27,'#242a24',False,True);label(d,(x,y+49),'do seu jeito.',27,'#708071',False,True);label(d,(x,y+84),'Cada livro guarda um lugar para voltar.',10,'#92958b')
        rr(d,(250,95,374,129),6,'#33483d');label(d,(261,106),'＋ Adicionar livro',9,'white',True)
        fy=156;rr(d,(16,fy,W-16,fy+168),9,'#e9e8de');label(d,(32,fy+17),'●  SUA LEITURA ATUAL',8,'#71806e',True);label(d,(32,fy+50),'A vida invisível',20,'#293129',False,True);label(d,(32,fy+74),'de Addie LaRue',20,'#293129',False,True);label(d,(32,fy+105),'V. E. Schwab · 504 páginas',9,'#888a81');rr(d,(32,fy+125,133,fy+154),5,'#33483d');label(d,(43,fy+134),'Registrar leitura',9,'white',True)
        book_rect=(259,fy+37,329,fy+142);cover(d,book_rect,'A vida\ninvisível','V. E. Schwab','#755b76','#e3d4e1')
        sy=343;rr(d,(16,sy,W-16,sy+142),7,'#fbfaf6','#e5e4dc');
        for i,(a,b) in enumerate([('Na estante','12'),('Lidos este ano','4'),('Páginas lidas','276'),('Meta do ano','4 de 20')]):
            cx=30+(i%2)*174;cy=sy+19+(i//2)*64;label(d,(cx,cy),a,9,'#96998f');label(d,(cx,cy+17),b,18,'#414940',False,True)
        hy=512;label(d,(16,hy),'O QUE TEM POR AQUI',8,'#a0a196',True);label(d,(16,hy+17),'Sua estante',23,'#2d332c',False,True);label(d,(150,hy+26),'12 livros',9,'#9b9d94')
        if mode=='search':
            rr(d,(16,hy+54,W-16,hy+89),6,'#fbfaf6','#e6e5dd');label(d,(27,hy+64),'⌕',16,'#979a91');label(d,(53,hy+66),'Torto arado',11,'#555b53');label(d,(16,hy+102),'Tudo     Em leitura     Na lista     Concluídos',9,'#718071')
        else:
            rr(d,(16,hy+54,W-16,hy+90),6,'#fbfaf6','#e6e5dd');label(d,(26,hy+65),'⌕  Buscar título, autor...',10,'#979a91');label(d,(17,hy+104),'Tudo   Em leitura   Na lista   Concluídos',9,'#718071')
        titles=[('Torto arado','Itamar Vieira Junior','#475a50','#d6d9c5'),('Kindred: laços','Octavia E. Butler','#43586b','#d9c89e'),('Tudo é rio','Carla Madeira','#a46b69','#ead7c8'),('O livro dos','Eduardo Galeano','#6d5d4b','#e6d9c4')]
        if mode=='search':titles=titles[:1]
        for i,(t,a,c,p) in enumerate(titles):
            col=i%2;row=i//2;xx=20+col*178;yy=hy+132+row*232
            rr(d,(xx,yy,xx+158,yy+164),5,p);cover(d,(xx+27,yy+13,xx+131,yy+153),t,a,c,p);label(d,(xx,yy+173),t,12,'#363c35',False,True);label(d,(xx,yy+192),a[:22],8,'#92958b');label(d,(xx,yy+210),'★★★★★',8,'#c39b4e')
        if mode=='modal':
            d.rectangle((0,0,W,H),fill='#1e272180');rr(d,(20,285,370,888),11,'#fbfaf6');label(d,(39,309),'UM NOVO CAPÍTULO',8,'#a0a196',True);label(d,(39,330),'Adicionar à estante',24,'#2c322b',False,True);label(d,(340,313),'×',21,'#7e8179')
            label(d,(39,381),'Título',9,'#777d73',True);rr(d,(39,397,351,433),5,'#fffefa','#e2e1d9');label(d,(49,408),'A biblioteca da meia-noite',10)
            label(d,(39,454),'Autor(a)',9,'#777d73',True);rr(d,(39,470,351,506),5,'#fffefa','#e2e1d9');label(d,(49,481),'Matt Haig',10)
            for i,(title,val) in enumerate([('Gênero','Ficção'),('Status','Quero ler'),('ISBN','978...'),('Ano','2020'),('Páginas','304'),('Sua nota','Sem avaliação')]):
                col=i%2;row=i//2;xx=39+col*163;yy=526+row*74;label(d,(xx,yy),title,9,'#777d73',True);rr(d,(xx,yy+16,xx+149,yy+49),5,'#fffefa','#e2e1d9');label(d,(xx+9,yy+27),val,9,'#777d73')
            label(d,(39,758),'Suas anotações',9,'#777d73',True);rr(d,(39,775,351,829),5,'#fffefa','#e2e1d9');label(d,(49,786),'Uma lembrança para guardar...',9,'#96998f')
            rr(d,(226,845,351,882),5,'#33483d');label(d,(250,857),'Salvar livro',10,'white',True)
        return im
    # desktop chrome/sidebar
    d.rectangle((0,0,250,H),fill='#26382f');rr(d,(27,23,60,56),9,'#e5e8dc');label(d,(36,27),'l.',23,'#34493d',False,True);label(d,(69,31),'libmag.',20,'#f6f6ef',True)
    label(d,(27,87),'S U A   B I B L I O T E C A',9,'#94a295',True)
    nav=[('▤','Minha estante','12'),('◷','Lendo agora',''),('♡','Quero ler',''),('✓','Concluídos',''),('✳','Favoritos','')]
    for i,(ico,name,n) in enumerate(nav):
        yy=110+i*42
        if i==0:rr(d,(19,yy,231,yy+36),7,'#ffffff13')
        label(d,(31,yy+10),['L','◷','♡','✓','✳'][i],13,'#e1c997' if i==0 else '#aebbad');label(d,(58,yy+11),name,11,'#fff' if i==0 else '#c3ccc1',i==0)
        if n:label(d,(209,yy+12),n,9,'#a6b2a4')
    d.line((25,334,226,334),fill='#ffffff24');label(d,(29,355),'C O L E Ç Õ E S',8,'#94a295',True)
    for i,name in enumerate(['Para reler','Clube do livro']):
        yy=382+i*31;d.ellipse((31,yy+5,40,yy+14),fill=['#b08a65','#779088'][i]);label(d,(51,yy+3),name,10,'#c0cabe')
    rr(d,(20,744,230,862),8,'#ffffff0b','#ffffff18');label(d,(34,754),'“',33,'#c9b991',False,True);label(d,(34,791),'Os livros são uma forma de',11,'#e8e9dd',False,True);label(d,(34,809),'viajar sem sair do lugar.',11,'#e8e9dd',False,True);label(d,(34,839),'— leitura de hoje',8,'#98a694')
    d.line((20,930,230,930),fill='#ffffff24');d.ellipse((27,947,57,977),fill='#c9b997');label(d,(38,949),'L',12,'#433f33',True,True);label(d,(67,951),'Leitor(a)',10,'#fff',True);label(d,(67,967),'Sua biblioteca pessoal',8,'#a6b2a4')
    d.rectangle((250,0,W,66),fill='#f8f7f2');d.line((250,65,W,65),fill='#e5e4dc');label(d,(288,27),'Biblioteca    /    Minha estante',10,'#92958b');rr(d,(1030,17,1245,50),6,'#fdfcf8','#e6e5dd');label(d,(1042,28),'⌕  Buscar na biblioteca',10,'#9a9d95');label(d,(1223,27),'/',10,'#a7a9a0');d.ellipse((1261,18,1293,50),fill='#fffefa',outline='#e6e5dd');label(d,(1271,24),'◐',14,'#737970');d.ellipse((1302,18,1334,50),fill='#fffefa',outline='#e6e5dd');label(d,(1312,23),'↥',15,'#737970');d.ellipse((1345,18,1375,48),fill='#c9b997');label(d,(1355,22),'L',13,'#433f33',True,True)
    px=288;label(d,(px,91),'SÁBADO, 12 DE DEZEMBRO',8,'#a0a196',True);label(d,(px,111),'Sua estante, do seu jeito.',30,'#222720',False,True);label(d,(px,151),'Cada livro guarda um lugar para voltar.',10,'#8e9188');rr(d,(1210,112,1375,148),6,'#33483d');label(d,(1230,124),'＋  Adicionar livro',10,'white',True)
    fy=178;rr(d,(288,fy,1375,fy+180),10,'#e9e8de');label(d,(315,fy+23),'●  SUA LEITURA ATUAL',8,'#737f70',True)
    if mode=='detail':
        label(d,(315,fy+57),'Torto arado',26,'#293129',False,True);label(d,(315,fy+91),'Itamar Vieira Junior · 264 páginas',10,'#85877d');rr(d,(315,fy+118,430,fy+151),5,'#33483d');label(d,(328,fy+128),'Registrar leitura',9,'white',True)
    else:
        label(d,(315,fy+57),'A vida invisível de Addie LaRue',25,'#293129',False,True);label(d,(315,fy+91),'V. E. Schwab · 504 páginas',10,'#85877d');rr(d,(315,fy+118,430,fy+151),5,'#33483d');label(d,(328,fy+128),'Registrar leitura',9,'white',True)
    cover(d,(1140,fy+21,1243,fy+160),'A vida\ninvisível','V. E. Schwab','#755b76','#e3d4e1');label(d,(1295,fy+153),'38%     ━━━━━━━━',9,'#727a6d')
    sy=376;rr(d,(288,sy,1375,sy+72),7,'#fbfaf6','#e5e4dc')
    stats=[('▤','Na estante','12'),('✓','Lidos este ano','4'),('✳','Páginas lidas','276'),('◉','Meta do ano','4 de 20')]
    for i,(ico,name,val) in enumerate(stats):
        xx=309+i*266
        if i:d.line((xx-14,sy+17,xx-14,sy+55),fill='#e9e8df')
        label(d,(xx,sy+25),ico,14,['#7f877c','#718b72','#bf9a57','#7f877c'][i]);label(d,(xx+28,sy+17),name,8,'#999c92');label(d,(xx+28,sy+33),val,17,'#414940',False,True)
    hy=476;label(d,(288,hy),'O QUE TEM POR AQUI',8,'#a0a196',True);label(d,(288,hy+17),'Sua estante',23,'#2d332c',False,True);label(d,(420,hy+28),'12 livros',9,'#9b9d94');rr(d,(1330,hy+11,1374,hy+39),5,'#fbfaf6','#e0dfd7');label(d,(1340,hy+17),'▦  ☷',11,'#596952')
    ty=hy+52;d.line((288,ty+32,1375,ty+32),fill='#e5e4dc');
    tabs=['Tudo','Em leitura','Na lista','Concluídos','Favoritos'];x=288
    for i,t in enumerate(tabs):
        width=[45,72,53,73,55][i]
        if i==0:rr(d,(x,ty, x+width,ty+25),5,'#e8ece5')
        label(d,(x+8,ty+8),t,9,'#51644f' if i==0 else '#92958b',i==0);x+=width+5
    rr(d,(950,ty-1,1129,ty+27),5,'#fbfaf6','#e6e5dd');label(d,(960,ty+8),'⌕  Título, autor, ISBN...',8,'#a1a49b');rr(d,(1136,ty-1,1238,ty+27),5,'#fbfaf6','#e6e5dd');label(d,(1145,ty+8),'Recentes  ▾',8,'#7b8077');rr(d,(1245,ty-1,1276,ty+27),5,'#fbfaf6','#e6e5dd');label(d,(1253,ty+6),'☷',13,'#72786f')
    books=[('Torto arado','Itamar Vieira Junior','#475a50','#d6d9c5','★★★★★'),('Kindred: laços de sangue','Octavia E. Butler','#43586b','#d9c89e','★★★★★'),('O livro dos abraços','Eduardo Galeano','#6d5d4b','#e6d9c4',''),('Tudo é rio','Carla Madeira','#a46b69','#ead7c8','★★★★'),('A biblioteca da meia-noite','Matt Haig','#a46c52','#e7d5bd','★★★★★'),('O oceano no fim do caminho','Neil Gaiman','#687481','#d8c9a4','')]
    if mode=='search':books=books[:3]
    for i,(title,author,c,p,rating) in enumerate(books):
        col=i%6;xx=288+col*178;yy=ty+47
        rr(d,(xx,yy,xx+162,yy+173),5,p);cover(d,(xx+28,yy+8,xx+134,yy+153),title,author,c,p)
        label(d,(xx,yy+179),title[:24],11,'#363c35',False,True);label(d,(xx,yy+196),author[:22],8,'#92958b');label(d,(xx,yy+211),rating,8,'#c39b4e')
    if mode=='search':
        rr(d,(890,99,1279,145),6,'#fffefa','#e6e5dd');label(d,(906,115),'⌕  Torto arado',13,'#555b53');label(d,(1238,115),'×',14,'#858980')
    return im

def cover(d,box,title,author,color,paper):
    x1,y1,x2,y2=box;d.rounded_rectangle(box,radius=3,fill=color)
    d.rectangle((x1+7,y1,x1+9,y2),fill='#f5e8d130');d.line((x2-5,y1+3,x2-5,y2-3),fill='#211c171a')
    maxw=(x2-x1)-27
    parts=title.split('\\n')
    yy=y1+16
    for part in parts:
        for line in wrapped(part,maxw,17):
            d.text((x1+16,yy),line,font=font(SERIF,14),fill=paper);yy+=17
    for j,line in enumerate(wrapped(author,(x2-x1)-24,8)[:2]):d.text((x1+16,yy+7+j*11),line,font=font(SANS,7),fill='#f5ede1cc')
    # irregular fine line detail: quiet bookplate rather than a generic gradient
    d.arc((x2-40,y2-38,x2-9,y2-7),188,342,fill='#f2e6d77a',width=1)
    d.arc((x2-35,y2-34,x2-14,y2-13),30,195,fill='#f2e6d755',width=1)

def wrapped(text,width,size):
    f=font(SERIF,size);out=[];cur=''
    for word in text.split():
        trial=(cur+' '+word).strip()
        if cur and f.getlength(trial)>width:out.append(cur);cur=word
        else:cur=trial
    if cur:out.append(cur)
    return out

# Three clean, consistent screenshots and a short product walkthrough GIF.
frame('home').save(OUT/'desktop-shelf.png',optimize=True)
frame('modal',mobile=True).save(OUT/'add-book-mobile.png',optimize=True)
frame('detail').save(OUT/'reading-now.png',optimize=True)
frames=[frame('home'),frame('search'),frame('detail'),frame('modal')]
frames[0].save(OUT/'libmag-tour.gif',save_all=True,append_images=frames[1:],duration=[1250,1150,1250,1400],loop=0,optimize=True,disposal=2)
