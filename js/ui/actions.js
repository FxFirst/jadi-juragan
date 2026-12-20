// Navigasi layar & penanganan semua aksi tombol.
function go(scr){
  U.screen=scr;
  if(scr!=='lobby'&&scr!=='online')U.err='';
  const g=scr==='game';
  $('menu').hidden=g;$('game').hidden=!g;
  if(g){render();requestAnimationFrame(()=>S.players.length&&follow(posOf(S.turn)))}else renderMenu();
  window.scrollTo(0,0);
}

function act(a,i,t){
  if(a!=='endgame')S.confirmEnd=false;
  if(a!=='new')S.confirmNew=false;
  const GAME=['rollp','rollk','payjail','usefree','buy','end','bankrupt','build','sell','mort','unmort','inv','loan','sellinv'];
  if(GAME.includes(a)&&(!canAct()||S.busy))return;
  const p=cur();
  if(GAME.includes(a))S.turnAt=Date.now();
  switch(a){
    case 'go-online':go('online');initOnline();return;
    case 'go-local':go('local');return;
    case 'go-rules':go('rules');return;
    case 'menu':go('menu');return;
    case 'resume-local':{const d=load();if(d){S=d;S.mode='local';go('game')}return}
    case 'resume-online':if(PR.code||ON.code){go('online');initOnline().then(()=>joinRoom(ON.code||PR.code))}return;
    case 'pick':U.char=i;savePrefs();renderMenu();return;
    case 'create':createRoom();return;
    case 'join':joinRoom(U.jcode);return;
    case 'copy':try{navigator.clipboard.writeText(location.origin+location.pathname+'#'+ON.code).then(()=>toast('Link undangan disalin. Kirim ke teman!'),()=>{})}catch(e){}return;
    case 'leave':leaveRoom();return;
    case 'ostart':startOnline();return;
    case 'start':startLocal();return;
    case 'help':helpOpen(t);return;
    case 'closehelp':helpClose();return;
    case 'gok':guideOk();return;
    case 'gtoff':guideOff();helpRender();return;
    case 'guideon':GST.off=false;gSave();helpRender();guideUpdate();flash('Panduan menyala lagi.');return;
    case 'greset':guideReset();helpRender();guideUpdate();return;
    case 'tomenu':U.info=false;U.pop=null;U.helpOpen=false;go('menu');return;
    case 'tab':U.tab=i;U.pop=i===0?1:2;render();return;
    case 'pop':U.pop=U.pop===i?null:i;if(i===1)U.tab=0;if(i===2&&U.tab!==2)U.tab=1;render();return;
    case 'closepop':U.pop=null;render();return;
    case 'closeinfo':U.info=false;render();return;
    case 'bkp':U.bk=i;render();return;
    case 'sellinv':sellInv(S.turn,i);break;
    case 'inv':if(!S.bank)return;invest(S.turn,Math.floor(i/10),i%10);break;
    case 'loan':if(!S.bank)return;takeLoan(S.turn,i);break;
    case 'cpj':U.cj=U.cj||{};if(S.cpns)U.cj[S.cpns.id+':'+i]=true;render();return;
    case 'cpx':U.cj=U.cj||{};if(S.cpns)U.cj[S.cpns.id+':'+i]='no';render();return;
    case 'cpa':{
      const c=S.cpns,qpi=Math.floor(i/10),ch=i%10,qp=S.players[qpi];if(!c||!qp||!c.elig.includes(qpi)||c.done.includes(qpi))return;
      if(S.mode==='online'){
        if(qp.uid!==ON.me)return;
        U.cans=U.cans||{};const a=U.cans[c.id]=U.cans[c.id]||[];if(a.length>=CPN.n)return;a.push(ch);
        ON.db.doc(`rooms/${S.code}/cpns/${ON.me}`).set({uid:ON.me,id:c.id,ans:a.slice(),at:Date.now()}).catch(()=>toast('Jawaban CPNS gagal terkirim.'));
      }else{const a=c.ans[qpi]=c.ans[qpi]||[];if(a.length>=CPN.n)return;a.push(ch)}
      render();return;
    }
    case 'vote':{
      if(!canVote()||(S.phase!=='roll'&&S.phase!=='act'))return;
      if(S.mode==='online'){
        const mine=!!(ON.votes&&ON.votes[ON.me]&&ON.votes[ON.me].v);
        ON.votes=ON.votes||{};ON.votes[ON.me]={uid:ON.me,v:!mine};
        ON.db.doc(`rooms/${S.code}/votes/${ON.me}`).set({uid:ON.me,v:!mine,at:Date.now()}).catch(()=>toast('Gagal mengirim pilihan.'));
        if(canAct()&&!S.busy&&checkVotes())push();
        render();return;
      }
      S.votes=S.votes||{};S.votes[i]=!S.votes[i];
      log(`${S.players[i].name} ${S.votes[i]?'ingin menyudahi permainan':'batal menyudahi permainan'} (${voteCount()}/${voteNeed()}).`);
      checkVotes();render();return;
    }
    case 'ireshide':U.iresHide=S.ires&&S.ires.id;render();return;
    case 'bkhide':U.bkHide=S.bk&&S.bk.id;render();return;
    case 'hidecard':U.cardHide=S.card&&S.card.id;render();return;
    case 'goquiz':U.pop=3;render();return;
    case 'gobank':U.pop=0;render();return;
    case 'goaset':{const me=S.players[S.turn];U.tab=Object.values(S.own).some(o=>o.o===S.turn&&!o.m)||!me||!invActive(me).length?1:2;U.pop=2;render();return}
    case 'skin':{
      if(S.busy)return;
      const mi=S.mode==='online'?myIdx():S.turn;if(mi==null||mi<0||!S.players[mi])return;
      const q=S.players[mi];q.ds=(skinIdx(mi)+1)%DSKINS.length;
      // Online: pemain yang bukan gilirannya tidak boleh menulis state (bisa menimpa perubahan pemain yang sedang main).
      // Pilihan disimpan di perangkat dan ikut terkirim saat dia melempar dadu.
      if(S.mode==='online'){U.skinPref=q.ds;try{localStorage.setItem('jn-ds',String(q.ds))}catch(e){}if(canAct())push()}
      render();flash('Dadu '+q.name+': '+DSKINS[q.ds].n);SFX.click();return;
    }
    case 'snd':{const on=SFX.toggle();render();flash(on?'Suara menyala':'Suara dimatikan');return}
    case 'tip':U.tip=U.tip===i?null:i;render();return;
    case 'zin':setZoom((U.zoom||1)+.4);return;
    case 'zout':setZoom((U.zoom||1)-.4);return;
    case 'pickjob':{
      const p0=cur();if(!canAct()||S.busy||!p0.quiz||p0.quiz.type!=='pick')return;
      const job=JOBLIST[i];if(!job||(job==='pns'&&!p0.quiz.cpns)||(p0.quiz.only&&job!=='pns'))return;
      p0.quiz=mkAsk(job==='pns'?'cpns':'job',job);
      log(`${p0.name} daftar ${job==='pns'?'tes CPNS':'tes kerja '+JOBS[job].n}. Soal harus dijawab sebelum gilirannya berikutnya.`);
      push();render();return;
    }
    case 'skipjob':{
      const p0=cur();if(!canAct()||S.busy||!p0.quiz||p0.quiz.type!=='pick')return;
      p0.quiz=null;log(`${p0.name} melewatkan tawaran kali ini.`);push();render();return;
    }
    case 'ans':{
      const qpi=Math.floor(i/10),ch=i%10,qp=S.players[qpi];
      if(!qp||!qp.quiz||qp.quiz.type!=='ask'||S.busy)return;
      if(S.mode==='online'){
        if(qp.uid!==ON.me)return;
        if(canAct()){resolveQuiz(qpi,ch);push();render();return}
        // Bukan giliranmu: kumpulkan jawaban per soal, kirim sebagai daftar. Berhenti kalau sudah salah atau semua soal terjawab.
        U.ans=U.ans||{};
        {const q=qp.quiz,idx=qIdx(q),pool=poolOf(q),arr=(U.ans[q.id]||[]).slice();
         if(arr.length>=idx.length||(arr.length&&pool[idx[arr.length-1]].a!==arr[arr.length-1]))return;
         arr.push(ch);U.ans[q.id]=arr;
         ON.db.doc(`rooms/${S.code}/answers/${ON.me}`).set({uid:ON.me,qid:q.id,choice:arr[0],choices:arr,at:Date.now()}).catch(()=>toast('Jawaban gagal terkirim.'))}
        render();return;
      }
      resolveQuiz(qpi,ch);render();return;
    }
    case 'rollp':doRoll('pelan');return;
    case 'rollk':doRoll('kencang');return;
    case 'skip':
      if(S.mode==='online'&&!canAct()&&Date.now()-(S.turnAt||0)>60000&&(S.phase==='roll'||S.phase==='act')){log(`${p.name} tidak aktif, gilirannya dilewati.`);next();push()}
      break;
    case 'payjail':
      if(!p.inJail||p.money<=0)break;
      {const f=fineOf(p);pay(p,null,f);p.inJail=false;p.jail=0;
      log(`${p.name} bayar denda tilang ${fmt(f)} (10% dari tabungan). Silakan lempar dadu.`)}break;
    case 'usefree':
      if(!p.free)break;
      p.free--;p.inJail=false;p.jail=0;
      log(`${p.name} pakai kartu Bebas Tilang. Silakan lempar dadu.`);break;
    case 'buy':{
      const t=T[p.pos];
      const bp=buyPrice(p,t);
      if(!S.canBuy||p.money<bp)break;
      p.money-=bp;S.own[p.pos]={o:S.turn,h:0,m:false};S.canBuy=false;fx(S.turn,'happy','SAH!',1);
      log(`${p.name} beli ${t.n} seharga ${fmt(bp)}${bp<t.p?' (hasil nawar)':''}.`);break;
    }
    case 'end':
      if(p.money<0)break;
      if(S.again&&!p.inJail){S.phase='roll';S.canBuy=false;S.card=null;log(`${p.name} dapat dobel, lempar lagi!`)}
      else next();
      break;
    case 'bankrupt':bankrupt();break;
    case 'build':{
      const t=T[i],o=S.own[i],c=buildCost(p,t);
      if(!o||o.o!==S.turn||o.h>=4||p.money<c||!full(t.g,S.turn))break;
      o.h++;p.money-=c;fx(S.turn,'happy',o.h===4?'Ruko!':'Rumah!',1);
      log(`${p.name} bangun ${o.h===4?'ruko':'rumah'} di ${t.n} (${fmt(c)}).`);break;
    }
    case 'sell':{
      const t=T[i],o=S.own[i];
      if(!o||o.o!==S.turn||!o.h)break;
      o.h--;p.money+=hc(t)/2;
      log(`${p.name} jual satu bangunan di ${t.n}, dapat ${fmt(hc(t)/2)}.`);break;
    }
    case 'mort':{
      const t=T[i],o=S.own[i];
      if(!o||o.o!==S.turn||o.m||o.h)break;
      o.m=true;p.money+=Math.floor(t.p/2);
      log(`${p.name} gadai ${t.n}, dapat ${fmt(Math.floor(t.p/2))}.`);break;
    }
    case 'unmort':{
      const t=T[i],o=S.own[i],c=Math.ceil(t.p*.55);
      if(!o||o.o!==S.turn||!o.m||p.money<c)break;
      o.m=false;p.money-=c;
      log(`${p.name} tebus ${t.n} seharga ${fmt(c)}.`);break;
    }
    case 'endgame':
      if(S.mode==='online'&&!isHost())break;
      if(!S.confirmEnd){S.confirmEnd=true;break}
      S.confirmEnd=false;S.phase='over';log('Permainan diakhiri. Saatnya hitung kekayaan!');push();break;
    case 'new':
      if(S.mode==='online'){leaveRoom();return}
      if((S.phase==='roll'||S.phase==='act')&&!S.confirmNew){S.confirmNew=true;break}
      S=blank();go('local');return;
  }
  if(GAME.includes(a))push();
  render();
}
