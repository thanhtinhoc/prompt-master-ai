import{d as e,n as t,s as n,t as r,u as i}from"./character-Du5Cq0Zc.js";import{w as a}from"./db-DRAITsD2.js";var o={vi:{scene:`CẢNH`,duration:`Thời lượng`,seconds:`giây`,aspect:`Tỉ lệ khung hình`,style:`PHONG CÁCH HÌNH ẢNH (cố định toàn dự án)`,location:`BỐI CẢNH`,chars:`NHÂN VẬT TRONG CẢNH (mô tả cố định — không được thay đổi)`,inScene:`Trong cảnh này`,props:`ĐẠO CỤ / PHƯƠNG TIỆN`,action:`HÀNH ĐỘNG`,start:`TRẠNG THÁI ĐẦU CẢNH`,end:`TRẠNG THÁI CUỐI CẢNH`,camera:`CAMERA`,angle:`Góc máy`,move:`Chuyển động`,dialogue:`LỜI THOẠI`,narrator:`Người dẫn chuyện`,audio:`ÂM THANH`,consistency:`YÊU CẦU NHẤT QUÁN`,avoid:`TRÁNH`,keyframe:`KHUNG HÌNH TĨNH (ảnh đại diện đầu cảnh)`,time:`thời gian`,light:`ánh sáng`,position:`vị trí`,direction:`hướng`,holding:`đang cầm`,outfit:`trang phục`,emotion:`cảm xúc`,transition:`Chuyển cảnh`,post:`HẬU KỲ ÂM THANH (lồng tiếng/dựng sau)`,state:`trạng thái`,consistencyText:`Giữ đúng khuôn mặt, kiểu tóc, màu tóc, màu da, vóc dáng, trang phục và phụ kiện của từng nhân vật như mô tả ở trên. Không hoán đổi trang phục, đặc điểm hay lời thoại giữa các nhân vật. Không thêm nhân vật không được mô tả.`},en:{scene:`SCENE`,duration:`Duration`,seconds:`seconds`,aspect:`Aspect ratio`,style:`VISUAL STYLE (fixed for whole project)`,location:`SETTING`,chars:`CHARACTERS IN SCENE (fixed description — must not change)`,inScene:`In this scene`,props:`PROPS / VEHICLES`,action:`ACTION`,start:`START OF SCENE`,end:`END OF SCENE`,camera:`CAMERA`,angle:`Angle`,move:`Movement`,dialogue:`DIALOGUE`,narrator:`Narrator`,audio:`AUDIO`,consistency:`CONSISTENCY REQUIREMENTS`,avoid:`AVOID`,keyframe:`STILL KEYFRAME (first frame of scene)`,time:`time`,light:`lighting`,position:`position`,direction:`facing`,holding:`holding`,outfit:`outfit`,emotion:`emotion`,transition:`Transition`,post:`AUDIO POST-PRODUCTION`,state:`state`,consistencyText:`Keep each character's face, hairstyle, hair color, skin tone, body build, outfit and accessories exactly as described above. Do not swap outfits, features or dialogue between characters. Do not add undescribed characters.`}};function s(n,r,s){let c=o[s],l=[];a(r.time)&&l.push(`${c.time}: ${a(r.time)}`),a(r.lighting)&&l.push(`${c.light}: ${a(r.lighting)}`);for(let[e,a]of Object.entries(r.characters??{})){let r=i(n,e);if(!r)continue;let o=[a.position&&`${c.position} ${a.position}`,a.direction&&`${c.direction} ${a.direction}`,a.holding&&`${c.holding} ${a.holding}`,a.outfit&&`${c.outfit} ${a.outfit}`,a.emotion&&`${c.emotion} ${a.emotion}`].filter(Boolean);o.length&&l.push(`[${r.code}] ${t(r)}: ${o.join(`, `)}`)}for(let[t,i]of Object.entries(r.props??{})){let r=e(n,t);r&&a(i)&&l.push(`[${r.code}] ${r.name}: ${a(i)}`)}return l.join(`; `)}function c(e){return[...e.entities.filter(e=>[`style`,`palette`,`lighting`].includes(e.kind))].sort((t,n)=>Number(n.id===e.styleEntityId)-Number(t.id===e.styleEntityId)).map(e=>`[${e.code}] ${e.name}: ${a(e.description)}`).join(`
`)}function l(e,t){return e.scenes.findIndex(e=>e.id===t.id)}function u(r,u,d={}){let f=d.lang??r.promptLanguage??`vi`,p=o[f],m=l(r,u),h=[];h.push(`[${p.scene} ${String(m+1).padStart(2,`0`)}/${String(r.scenes.length).padStart(2,`0`)}${a(u.title)?` – ${a(u.title)}`:``}] ${p.duration}: ${u.duration} ${p.seconds}. ${p.aspect}: ${r.aspectRatio}.`);let g=c(r);g&&h.push(`${p.style}:
${g}`);let _=e(r,u.locationId);if(_&&h.push(`${p.location} [${_.code}] ${_.name}: ${a(_.description)}`),u.cast.length){let e=u.cast.map(e=>{let t=i(r,e.characterId);if(!t)return``;let a=[e.position&&`${p.position}: ${e.position}`,e.pose&&`${f===`vi`?`tư thế`:`pose`}: ${e.pose}`,e.expression&&`${f===`vi`?`biểu cảm`:`expression`}: ${e.expression}`,e.gaze&&`${f===`vi`?`hướng nhìn`:`gaze`}: ${e.gaze}`,e.action&&`${f===`vi`?`hành động`:`action`}: ${e.action}`].filter(Boolean);return`- ${n(t,{scene:u,lang:f,includeBehavior:!0})}${a.length?`
  ${p.inScene}: ${a.join(`; `)}.`:``}`});h.push(`${p.chars}:
${e.filter(Boolean).join(`
`)}`)}let v=u.propIds.map(t=>e(r,t)).filter(Boolean);v.length&&h.push(`${p.props}:
${v.map(e=>`- [${e.code}] ${e.name}: ${a(e.description)}`).join(`
`)}`),a(u.action)&&h.push(`${p.action}: ${a(u.action)}`);let y=s(r,u.startState,f);y&&h.push(`${p.start}: ${y}`);let b=s(r,u.endState,f);b&&h.push(`${p.end}: ${b}`),(a(u.camera)||a(u.cameraMovement))&&h.push(`${p.camera}: ${[a(u.camera)&&`${p.angle} ${a(u.camera)}`,a(u.cameraMovement)&&`${p.move} ${a(u.cameraMovement)}`].filter(Boolean).join(`; `)}.`),a(u.transition)&&h.push(`${p.transition}: ${a(u.transition)}`);let x=u.dialogue.filter(e=>a(e.line)).map(e=>{let n=e.characterId?i(r,e.characterId):void 0;return`- ${n?`[${n.code}] ${t(n)}${a(n.attrs.voice)||a(n.attrs.accent)?` (${[n.attrs.voice,n.attrs.timbre,n.attrs.accent].map(a).filter(Boolean).join(`, `)})`:``}`:p.narrator}${e.tone?` [${e.tone}]`:``}: "${a(e.line)}"`}),S=!d.platform||d.platform.audio,C=[];x.length&&C.push(`${p.dialogue}:
${x.join(`
`)}`),a(u.audio)&&C.push(`${p.audio}: ${a(u.audio)}`),S&&h.push(...C),h.push(`${p.consistency}: ${p.consistencyText}`);let w=a(u.negative),T=d.platform?.negative??`sentence`;w&&T===`sentence`&&h.push(`${p.avoid}: ${w}`);let E=h.join(`

`);return w&&T===`field`&&(E+=`

Negative prompt: ${w}`),!S&&C.length&&(E+=`

--- ${p.post} ---
${C.join(`
`)}`),E}function d(t,r,u={}){let d=u.lang??t.promptLanguage??`vi`,f=o[d],p=[];p.push(`${f.keyframe} — ${f.scene} ${String(l(t,r)+1).padStart(2,`0`)}${a(r.title)?`: ${a(r.title)}`:``}. ${f.aspect}: ${t.aspectRatio}.`);let m=c(t);m&&p.push(`${f.style}:
${m}`);let h=e(t,r.locationId);h&&p.push(`${f.location} [${h.code}] ${h.name}: ${a(h.description)}`),r.cast.length&&p.push(`${f.chars}:
${r.cast.map(e=>{let o=i(t,e.characterId);if(!o)return``;let s=[e.position,e.pose,e.expression,e.gaze].map(e=>a(e)).filter(Boolean);return`- ${n(o,{scene:r,lang:d})}${s.length?`
  ${f.inScene}: ${s.join(`; `)}.`:``}`}).filter(Boolean).join(`
`)}`);let g=r.propIds.map(n=>e(t,n)).filter(Boolean);g.length&&p.push(`${f.props}: ${g.map(e=>`[${e.code}] ${e.name}: ${a(e.description)}`).join(`; `)}`);let _=s(t,r.startState,d);return _&&p.push(`${f.start}: ${_}`),a(r.action)&&p.push(`${d===`vi`?`Khoảnh khắc`:`Moment`}: ${a(r.action).split(/[.;]/)[0]}.`),a(r.camera)&&p.push(`${f.camera}: ${a(r.camera)}.`),p.push(`${f.consistency}: ${f.consistencyText}`),a(r.negative)&&p.push(`Negative prompt: ${a(r.negative)}`),p.join(`

`)}function f(e){return e.scenes.reduce((e,t)=>e+(Number(t.duration)||0),0)}function p(e,t={}){return`${[`KỊCH BẢN PHÂN CẢNH: ${e.name}`,e.description,`Tổng thời lượng: ${f(e)} giây • ${e.scenes.length} cảnh • Tỉ lệ ${e.aspectRatio}`].filter(Boolean).join(`
`)}
${e.characters.length?`
NHÂN VẬT:
${e.characters.map(e=>`- ${n(e,{includeVoice:!0,includeBehavior:!0})}`).join(`
`)}`:``}
${e.entities.length?`
HỒ SƠ BỐI CẢNH & ĐẠO CỤ:
${e.entities.map(e=>`- [${e.code}] (${r[e.kind]}) ${e.name}: ${a(e.description)}`).join(`
`)}`:``}

${e.scenes.map(n=>`${`=`.repeat(60)}
${u(e,n,t)}

>> PROMPT ẢNH KHUNG HÌNH ĐẦU:
${d(e,n,t)}`).join(`

`)}`}export{f as i,u as n,p as r,d as t};