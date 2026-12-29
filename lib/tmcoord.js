/* 위도·경도(WGS84) → 국내 평면직각좌표(TM) 변환 (GRS80 타원체, 횡메르카토르)
 * 지역원점: EPSG:5185 서부(125°) 5186 중부(127°) 5187 동부(129°) 5188 동해(131°)
 * 전국 단일: EPSG:5179 UTM-K, 5181 중부원점(가산 50만, 구 포털)
 * 반환: {x: 동쪽 방향(m, Easting), y: 북쪽 방향(m, Northing)}
 * (측량에서는 X=북, Y=동으로 부르기도 하므로 엑셀 열 이름에 '동(E)/북(N)'을 함께 표기)
 */
(function(){
  var CRS={
    5185:{name:'서부원점(GRS80)',lat0:38,lon0:125,k0:1,FE:200000,FN:600000},
    5186:{name:'중부원점(GRS80)',lat0:38,lon0:127,k0:1,FE:200000,FN:600000},
    5187:{name:'동부원점(GRS80)',lat0:38,lon0:129,k0:1,FE:200000,FN:600000},
    5188:{name:'동해원점(GRS80)',lat0:38,lon0:131,k0:1,FE:200000,FN:600000},
    5179:{name:'UTM-K(GRS80)',lat0:38,lon0:127.5,k0:0.9996,FE:1000000,FN:2000000},
    5181:{name:'중부원점(GRS80, 50만)',lat0:38,lon0:127,k0:1,FE:200000,FN:500000}
  };
  var a=6378137, f=1/298.257222101, e2=f*(2-f), ep2=e2/(1-e2);
  var e4=e2*e2, e6=e4*e2, D=Math.PI/180;
  function M(p){ return a*((1-e2/4-3*e4/64-5*e6/256)*p-(3*e2/8+3*e4/32+45*e6/1024)*Math.sin(2*p)+(15*e4/256+45*e6/1024)*Math.sin(4*p)-(35*e6/3072)*Math.sin(6*p)); }
  function toTM(lat,lng,code){
    var c=CRS[code]; if(!c||isNaN(lat)||isNaN(lng)) return null;
    var p=lat*D, l=lng*D, s=Math.sin(p), co=Math.cos(p), t=Math.tan(p);
    var N=a/Math.sqrt(1-e2*s*s), T=t*t, C=ep2*co*co, A=(l-c.lon0*D)*co;
    var x=c.FE+c.k0*N*(A+(1-T+C)*Math.pow(A,3)/6+(5-18*T+T*T+72*C-58*ep2)*Math.pow(A,5)/120);
    var y=c.FN+c.k0*(M(p)-M(c.lat0*D)+N*t*(A*A/2+(5-T+9*C+4*C*C)*Math.pow(A,4)/24+(61-58*T+T*T+600*C-330*ep2)*Math.pow(A,6)/720));
    return {x:Math.round(x*1000)/1000, y:Math.round(y*1000)/1000};
  }
  // 평면직각좌표(TM) → 위도·경도 (역변환). x: 동쪽(E), y: 북쪽(N)
  function fromTM(x,y,code){
    var c=CRS[code]; if(!c||isNaN(x)||isNaN(y)) return null;
    var e1=(1-Math.sqrt(1-e2))/(1+Math.sqrt(1-e2));
    var Mv=M(c.lat0*D)+(y-c.FN)/c.k0;
    var mu=Mv/(a*(1-e2/4-3*e4/64-5*e6/256));
    var p1=mu+(3*e1/2-27*Math.pow(e1,3)/32)*Math.sin(2*mu)+(21*e1*e1/16-55*Math.pow(e1,4)/32)*Math.sin(4*mu)
          +(151*Math.pow(e1,3)/96)*Math.sin(6*mu)+(1097*Math.pow(e1,4)/512)*Math.sin(8*mu);
    var s1=Math.sin(p1), c1=Math.cos(p1), t1=Math.tan(p1);
    var N1=a/Math.sqrt(1-e2*s1*s1), R1=a*(1-e2)/Math.pow(1-e2*s1*s1,1.5);
    var T1=t1*t1, C1=ep2*c1*c1, Dd=(x-c.FE)/(N1*c.k0);
    var lat=p1-(N1*t1/R1)*(Dd*Dd/2-(5+3*T1+10*C1-4*C1*C1-9*ep2)*Math.pow(Dd,4)/24
          +(61+90*T1+298*C1+45*T1*T1-252*ep2-3*C1*C1)*Math.pow(Dd,6)/720);
    var lng=c.lon0*D+(Dd-(1+2*T1+C1)*Math.pow(Dd,3)/6+(5-2*C1+28*T1-3*C1*C1+8*ep2+24*T1*T1)*Math.pow(Dd,5)/120)/c1;
    return {lat:lat/D, lng:lng/D};
  }
  // 측정 위치 경도에 맞는 지역 원점: 서부(124~126°) 중부(126~128°) 동부(128~130°) 동해(130°~, 울릉·독도)
  function zoneOf(lng){ return lng<126?5185:lng<128?5186:lng<130?5187:5188; }
  window.TMC={CRS:CRS, toTM:toTM, fromTM:fromTM, zoneOf:zoneOf};
})();
