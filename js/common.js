/**
 * 目录
 * 生成图片对象方法
 * 原生动画参数
 * 图片素材路径
 */

// 图片变暗
// 像素级亮度调整
// 通过 getImageData 获取图片像素数据，遍历每个像素降低 RGB 亮度值
// function darken(ctx, obj, x, y,darkenAmount = 80, opacity = 1, w = 335, h = 212) {
//     //  1. 先将图片绘制到临时画布（避免污染原画布像素）
//     const tempCanvas = document.createElement('canvas');
//     const tempCtx = tempCanvas.getContext('2d');
//     tempCanvas.width = w;
//     tempCanvas.height = h;

//     tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
//     tempCtx.drawImage(obj, 0, 0);

//     const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
//     const data = imageData.data;

//     for (let i = 0; i < data.length; i += 4) {
//         const R = data[i];
//         const G = data[i + 1];
//         const B = data[i + 2];
//         const A = data[i + 3]; // 原图片的透明度

//         if (A === 0) {
//             data[i] = 0;
//             data[i + 1] = 0;
//             data[i + 2] = 0;
//             data[i + 3] = 0;
//         } else if (A > 0) {
//             data[i] = Math.max(0, R - darkenAmount);
//             data[i + 1] = Math.max(0, G - darkenAmount);
//             data[i + 2] = Math.max(0, B - darkenAmount);
//             data[i + 3] = Math.round(A * opacity);   // 透明度
//         }
//     }

//     tempCtx.putImageData(imageData, 0, 0);
//     ctx.drawImage(tempCanvas, x, y);
// }

// 图片变暗
// 像素级亮度调整
// brightness替换了
// 通过 getImageData 获取图片像素数据，遍历每个像素降低 RGB 亮度值
// function darken(ctx, obj, x, y, darkenAmount = 80, opacity = 1, scale = 0.6, offset = 88, w = 335, h = 212) {
//     const tempCanvas = document.createElement('canvas');
//     const tempCtx = tempCanvas.getContext('2d');
//     tempCanvas.width = w;
//     tempCanvas.height = h;

//     // 清空临时画布为透明，避免残留
//     tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
//     // 绘制原图到临时画布
//     tempCtx.drawImage(obj, 0, 0);

//     const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
//     const data = imageData.data;

//     for (let i = 0; i < data.length; i += 4) {
//         const R = data[i];
//         const G = data[i + 1];
//         const B = data[i + 2];
//         const A = data[i + 3]; // 原图片透明度

//         if (A === 0) {
//             // 原透明背景：保持完全透明，不做任何处理
//             data[i] = 0;
//             data[i + 1] = 0;
//             data[i + 2] = 0;
//             data[i + 3] = 0;
//         } else if (A > 0) {
//             // 1. 基础调色（匹配面板的缩放+偏移）
//             let newR = R * scale + offset;
//             let newG = G * scale + offset;
//             let newB = B * scale + offset;

//             // 2. 额外变暗（在基础调色后叠加，独立可控）
//             newR = newR - darkenAmount;
//             newG = newG - darkenAmount;
//             newB = newB - darkenAmount;

//             // 3. 限制通道值在0-255（避免颜色异常）
//             data[i] = Math.max(0, Math.min(255, newR));
//             data[i + 1] = Math.max(0, Math.min(255, newG));
//             data[i + 2] = Math.max(0, Math.min(255, newB));

//             // 4. 透明度控制（基于原透明度叠加）
//             data[i + 3] = Math.round(A * opacity);
//         }
//     }

//     // 处理后的像素放回临时画布，再绘制到目标位置
//     tempCtx.putImageData(imageData, 0, 0);
//     ctx.drawImage(tempCanvas, x, y);
// }

// 侦听普通变量
function bindVarListener(obj, variable, cb) {
    let originalValue = obj[variable];

    Object.defineProperty(obj, variable, {
        get() {
            // 修复：返回闭包保存的原始值，不触发递归
            return originalValue;
        },
        set(newVal) {
            if (newVal !== originalValue) {
                const oldValue = originalValue; // 可选：保存旧值传给回调
                originalValue = newVal; // 更新原始值（不触发递归）
                cb && cb(newVal, oldValue); // 触发回调，可传新/旧值
            }
        },
        enumerable: true,
        configurable: true
    });
}
// 侦听数组
/**
 * // 使用示例
    let arr = [1, 2];
    const proxyArr = createProxyArray(arr, (type, data, currentArr) => {
    console.log(`数组变更：${type}`, data, '当前数组：', [...currentArr]);
    });
    proxyArr.push(3); // 触发 length 变更 → 数组变更：length {oldVal:2, newVal:3} 当前数组：[1,2,3]
 * @param {*} arr 
 * @param {*} cb 
 * @returns 
 */
function watchArray(arr, handlers = {}) {
    return new Proxy(arr, {
        get: (target, prop) => {
            // 监听数组属性读取（包括索引、length、方法名）
            handlers.get?.(prop, target[prop], 'get', target);
            // 若读取的是数组方法（如 push），返回绑定原数组的函数（确保 this 指向正确）
            if (typeof target[prop] === 'function') {
                return function (...args) {
                    const oldArr = [...target]; // 保存操作前的数组
                    const result = target[prop].apply(target, args); // 执行数组方法
                    handlers.arrayMethod?.(prop, args, oldArr, target, 'method'); // 监听方法调用
                    return result;
                };
            }
            return target[prop];
        },
        set: (target, prop, value) => {
            const oldValue = target[prop];
            const isNewProp = !(prop in target); // 判断是新增索引/属性，还是修改

            // 处理数组长度修改（prop 为 'length' 时）
            if (prop === 'length') {
                const oldLength = target.length;
                target[prop] = value;
                handlers.set?.(prop, oldLength, value, 'length-change', target);
                return true;
            }

            // 处理索引修改/新增
            target[prop] = value;
            handlers.set?.(prop, oldValue, value, isNewProp ? 'add-index' : 'update-index', target);
            return true;
        },
        deleteProperty: (target, prop) => {
            const oldValue = target[prop];
            const isExist = prop in target;
            delete target[prop];
            if (isExist) {
                handlers.delete?.(prop, oldValue, 'delete-index', target);
            }
            return true;
        }
    });
}

// 生成图片对象方法
const imageFromPath = function (src) {
    let img = new Image()
    img.src = './images/' + src
    return img
}

// 等比例缩放
function drawScaledImage(ctx, image, x, y, scale = 1) {
    // 检查参数是否有效
    if (!ctx || !image) {
        console.error('缺少必要参数：ctx 和 image 为必填项');
        return;
    }

    // 计算缩放后的尺寸
    const scaledWidth = image.width * scale;
    const scaledHeight = image.height * scale;

    // 绘制缩放后的图像
    ctx.drawImage(image, x, y, scaledWidth, scaledHeight);
}

/**
 * 通用文字函数
 */
function drawCommonText(ctx, content, x, y, fontSize = 16, fontStyle = 'lighter', fontColor = "#ffffff") {
    ctx.save()
    ctx.font = `${fontStyle} ${fontSize}px CustomSong`;
    ctx.fillStyle = fontColor;
    ctx.fillText(content, x, y)
    ctx.restore()
}

/**
 * 绘制带【锐利发光】效果的文字（保留原函数参数结构，优化发光硬度）
 * @param {CanvasRenderingContext2D} ctx - Canvas上下文
 * @param {number} x - 文字x坐标
 * @param {number} y - 文字y坐标
 * @param {string} content - 文字内容（优先于options中的text）
 * @param {Object} options - 文字和发光效果的配置（可选）
 */
function drawGlowingText(ctx, x, y, content, options = {}) {
    const config = {
        text: content,
        fontSize: 16,
        glowColor: '#006666', // 保持原颜色
        glowStrength: 11,      // 保持发光范围
        textColor: '#ffffff',
        fontWeight: 'lighter', // 新增：设置字体粗细为轻量
        strokeLayers: 5,
        bili: 0.8,
        globalAlpha: 0.351,
        ...options
    };

    ctx.save();

    // 1. 关键：使用轻量字体并减小描边影响
    // 字体设置加入fontWeight，选择更纤细的字重
    ctx.font = `${config.fontWeight} ${config.fontSize}px CustomSong, sans-serif`;
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';

    // 2. 优化描边参数，减少对文字粗细的影响
    const totalGlowRange = config.glowStrength;
    const strokeLayers = config.strokeLayers; // 更少的描边层数，避免加粗效果
    // 更细的单层描边
    const singleStrokeWidth = totalGlowRange > 0 ? Math.max(config.bili, totalGlowRange / strokeLayers) : 0;

    ctx.strokeStyle = config.glowColor;
    ctx.globalAlpha = 0.351;
    ctx.lineWidth = singleStrokeWidth; // 更细的描边宽度
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 减少描边次数，避免文字边缘过度加粗
    for (let i = 0; i < strokeLayers; i++) {
        ctx.strokeText(config.text, x, y);
    }

    // 3. 绘制主体文字，保持清晰纤细
    ctx.globalAlpha = 1;
    ctx.fillStyle = config.textColor;
    ctx.fillText(config.text, x, y);

    ctx.restore();
}

// 绘制立体文字（当前进度/最大进度）
function draw3DText(ctx, x, y, text, options = null) {
    // let config = options ? {
    //     fontSize: '16',
    //     fillStyle1: 'rgba(0, 0, 0, 1)', // 阴影色：黑色
    //     fillStyle2: 'white', // 主文字色：白色
    //     strokeStyle: 'rgba(255, 255, 255, 0.1)', // 淡白描边
    //     lineWidth: 1
    // } : {};

    let config = options || {
        fontWeight: 'lighter',
        fontSize: '16',
        fillStyle1: 'rgba(0, 0, 0, 1)', // 阴影色：黑色
        fillStyle2: 'white', // 主文字色：白色
        strokeStyle: 'rgba(255, 255, 255, 0.1)', // 淡白描边
        lineWidth: 1
    };

    ctx.save()
    let fontWeight = config.fontWeight || 400
    // 先绘制深色描边（多层叠加增强立体效果）
    ctx.font = `${fontWeight} ${config.fontSize}px CustomSong`;
    ctx.fillStyle = config.fillStyle1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 多方向偏移形成立体效果
    ctx.fillText(text, x + 1, y + 1);

    // 再绘制主色文字（白色带描边）
    ctx.fillStyle = config.fillStyle2;
    ctx.fillText(text, x, y);

    // 文字描边增强可读性
    ctx.globalAlpha = 1;
    ctx.strokeStyle = config.strokeStyle;
    ctx.lineWidth = config.lineWidth || 1;
    ctx.strokeText(text, x, y);
    ctx.restore()
}


// 原生动画参数
const keyframesOptions = {
    iterations: 1,
    iterationStart: 0,
    delay: 0,
    endDelay: 0,
    direction: 'alternate',
    duration: 3000,
    fill: 'forwards',
    easing: 'ease-out',
}
let fightBaseUrl = './music/fight/'
// 音频素材路径
const allAudio = {
    oldFightAu: fightBaseUrl + 'aola_old_fight_bgm.mp3',
    fightWinAu: fightBaseUrl + 'aola_fight_win_bgm.mp3',
    fightLoseAu: fightBaseUrl + 'aola_fight_lose_bgm.mp3',
    fightLoadAu: fightBaseUrl + 'aola_fight_load_bgm.mp3'
}
// 图片素材路径
const allImg = {
    /**
     * 加载战斗之前
     */
    myIcon: 'fightLoad/myIcon/myIcon.png',
    vsIcon: 'fightLoad/vsIcon/vsIcon.png',
    // ------------------------------分割线---------------------------------------------
    /**
     * 正在战斗
     */
    //   startBg: 'coverBg.jpg',                          // 首屏背景图
    // bg: 'map/haiwen/haiwen.png',                       // 游戏背景
    bg: 'map/aixiscene/aixiscene.png',                    // 游戏背景
    fight_status: 'fight/fightStatus.png',                // 按钮状态
    fight_bg: 'fight/fightBg.png',                        // 战斗背景
    // zombieWon: 'zombieWon.png',                     // 胜利画面
    // loading: {                                      // loading 画面
    //     write: {
    //         path: 'loading/loading_*.png',
    //         len: 3,
    //     },
    // },
    /**
     * 属性图片表
     */
    // attributes_img_url: {
    //     fight: '格斗',
    //     flight: '飞行',
    //     crawl: '爬行',
    //     ground: '土',
    //     digital: '数码',
    //     machine: '机械',
    //     fire: '火',
    //     water: '水',
    //     wood: '木',
    //     electric: '电',
    //     mysterious: '神秘',
    //     ice: '冰',
    //     ancient: '上古',
    //     dark: '暗黑',
    //     light: '光明',
    //     dragon: '龙',
    //     holy: '圣灵',
    //     godWeapon: '神兵',
    //     king: '王'
    // },
    // 数字
    numbers: {
        normal: '/fight/number/normal/normal_*.png',
        hit: '/fight/number/hit/hit_*.png',
        addHp: '/fight/number/addHp/addHp_*.png'
    },
    // BOSS的血条
    boss_panel_img_url: '/fight/bossPanel/bossPanel_*.png',
    // 血量序列图
    pet_life_img_url: '/fight/life/life_*.png',
    // 亚比血条
    yabi_life_img_url: {
        path: '/fight/yaBiLife/yaBiLife_*.png',
        len: 11
    },
    attributes_img_url: 'attributes/*.png',
    fonts: {
        skill_font: 'images/fight/fonts/74_宋体_12pt_st.ttf',
    },
    /**
     * 战斗系列
     */
    /**
     * 回合倒计时
     */
    fight_count_down: "/fight/fightCountDown/*.png",
    // 公共按钮
    commonBtn: {
        // 取消按钮
        cancel: {
            path: 'commonBtn/cancel/*.png',
            w: 83,
            h: 37
        },
        // 确定按钮
        certain: {
            path: 'commonBtn/certain/*.png',
            w: 83,
            h: 37
        }
    },
    /**
     * 战斗按钮集合
     */
    buttons: {
        props: {
            path: 'Buttons/props/*.png',
            panel: '/fight/panels/props_panel.png',
            item: '/fight/props/*.png',
        },
        capture: {
            path: 'Buttons/capture/*.png',
            panel: '/fight/panels/capture_panel.png',
            item: '/fight/capture/*.png',
            vsLife: {
                path: '/fight/capture/vsLife/vsLife_*.png',
                len: 8
            }
        },                                               // 捕捉
        battle: {
            path: 'Buttons/battle/*.png',
            panel: '/fight/panels/battle_panel.png',
            // item: '/fight/props/*.png',
        },                                              // 战斗
        yabi: {
            path: 'Buttons/yabi/*.png',
            panel: '/fight/panels/yabi_panel.png',
            item: {
                path: '/fight/Buttons/yabiHolder/*.png',
                w: 47,
                h: 40
            },
            // 换宠的出战
            yabiBar: {
                path: '/fight/Buttons/yabiBar/*.png',
                w: 160,
                h: 32
            },
            // 技能面板，hover可查看技能信息
            skillPanel: {
                path: '/fight/Buttons/skillPanel/skillPanel.png',
                w: 172,
                h: 59
            }
        },                                               // 换宠
        // 逃跑
        escape: {
            path: 'Buttons/escape/*.png',
            panel: '/fight/panels/escape_panel.png',
            // item: '/fight/props/*.png',
        }
    },
    // 胜利面板和失败面板
    winPanel: '/fight/winAndLose/panel/winPanel.png',
    // 胜利光环
    winLogo: '/fight/winAndLose/win_logo.png',
    losePanel: '/fight/winAndLose/panel/losePanel.png',
    // 消息面板
    msgPanel: '/fight/panels/msg_panel.png',
    /**
     * 通用动画
     * 按照path和len格式编写
     */
    common: {
        /**
          * 加载战斗
          */
        fightLoadBg: {
            path: '/fightLoad/startMovie/startMovie_*.png',
            len: 35
        },
        // 遮罩层，让图层能够还原
        fightLoadBgMask: {
            path: '/fightLoad/startMovieMask/startMovieMask_*.png',
            len: 16
        },
        // 我的 - 加载进度条
        myIconProBar: {
            path: 'fightLoad/myIcon/progressBar/progressBar_*.png',
            len: 50
        },
        // vs - 加载进度条
        vsIconProBar: {
            path: 'fightLoad/vsIcon/progressBar/progressBar_*.png',
            len: 50
        },
        // ------------------------- 分割线 ----------------------
        // 回血动画
        revertHp: {
            path: 'fight/revertHp/*.png',
            len: 39
        },
        hit: {
            path: '/fight/hit/*.png',
            len: 13
        },
        // miss图片
        miss: {
            path: '/fight/miss/miss_*.png',
            len: 17
        },
        // boss血条图片
        bossLife: {
            path: '/fight/bossLife/bossLife_*.png',
            len: 100
        },
        // 胜利图片
        win: {
            path: '/fight/winAndLose/win/win_*.png',
            len: 12
        },
        // 胜利静态动画
        winWait: {
            path: '/fight/winAndLose/winWait/winWait_*.png',
            len: 15
        },
        // 胜利静态星星
        winStar: {
            path: '/fight/winAndLose/star/star_*.png',
            len: 9
        },
        // 失败图片
        lose: {
            path: '/fight/winAndLose/lose/lose_*.png',
            len: 16
        },
        // 失败退场图片
        failEffect: {
            path: '/fight/failEffect/failEffect_*.png',
            len: 26
        },
        // 成功入场图片
        petShow: {
            path: '/fight/petShow/petShow_*.png',
            len: 18
        },
        // 对战亚比成功入场图片
        vsPetShow: {
            path: '/fight/vsPetShow/vsPetShow_*.png',
            len: 21
        },
        // 换宠图片
        switchPet: {
            path: '/fight/switchPet/switchPet_*.png',
            len: 19
        },
        // 捕捉成功图片
        catchDone: {
            path: '/fight/catchDone/catchDone_*.png',
            len: 56,
            x: 50,
            y: -30
        },
        // 捕捉失败图片
        catchFail: {
            path: '/fight/catchFail/catchFail_*.png',
            len: 57,
            x: 50,
            y: -30
        },
        catchableAn: {
            path: '/fight/catchableAn/catchableAn_*.png',
            len: 8,
            x: 0,
            y: 0
        },
        // 异常类
        sleepStatus: {
            path: '/fight/status/sleep/sleep_*.png',
            len: 20
        },
        // 我方亚比退场动画
        escapeAn: {
            path: '/fight/escapeAn/escapeAn_*.png',
            len: 27
        }
    },

    /**
     * 技能面板
     */
    skill_panel: 'fight/skill_panel/*.png',
    pets: [
        /**
         * 这里是存放宠物图片的路径，并不是真正渲染宠物的，真正渲染的是在mian当中的pet_info的data里面
         * 但是这里的宠物图片会对应上场宠物的顺序，切宠的时候是mian当中的pet_info，所以这里的顺序要跟mian当中的一致
         */
        {
            name: 'jila',
            scale: 1,              // 等比例缩放                                      // 爆焰吉拉
            avatar: 'jila/avatar/avatar.png',
            // shadowCenter: {
            //     x: 164.4,
            //     y: 351.05
            // }
            // shadow: {
            //     offsetX: 186.3,
            //     offsetY: 368.5,
            //     w: 255,
            //     h: 79.9
            // },
            // 阴影位置和大小
            // shadow: {
            //     offsetX: 93.3,
            //     offsetY: 326.15,
            //     w: 142.2,
            //     h: 49.85
            // },
            skill_animation: {
                skill1: {
                    name: '魔高一丈',
                    path: 'fight/skillAn/dark/nastyPlot/nastyPlot_*.png',
                    len: 30,
                    lockFrame: 5,   // 技能释放的关键帧
                    x: 400,
                    y: 100
                },
                skill2: {
                    name: '烈火熊熊',
                    path: 'fight/skillAn/fire/fireBlaze/fireBlaze_*.png',
                    defenseLockFrame: 20,
                    len: 38,
                    x: -280,
                    y: -150
                },
                skill3: {
                    name: '火龙咆哮',
                    path: 'fight/skillAn/fire/fireDragon/fireDragon_*.png',
                    len: 38,
                    defenseLockFrame: 20,
                    lockFrame: 20,
                    x: -380,
                    y: -380
                },
                skill4: {
                    name: '烈焰焚天',
                    path: 'fight/skillAn/fire/eruption/eruption_*.png',
                    len: 45,
                    x: -500,
                    y: -600

                    // ,
                    // x: -450,
                    // y: -800
                }
            },
            actionAnimation: {
                attack: { // 攻击动画
                    path: 'jila/attack/attack_*.png',
                    len: 40,
                    shadowCenter: {
                        x: 448.25,
                        y: 497.65
                    },
                },
                attributes: { // 提升属性动画
                    path: 'jila/attributes/attributes_*.png',
                    len: 25,
                    shadowCenter: {
                        x: 221.05,
                        y: 477.3
                    }
                },
                defense: { // 防御动画
                    path: 'jila/defense/defense_*.png',
                    len: 16,
                    shadowCenter: {
                        x: 202.15,
                        y: 291.65
                    }
                },
                run: { // 移动动画
                    path: 'jila/run/run_*.png',
                    len: 18,
                    shadowCenter: {
                        x: 202.7,
                        y: 399.35
                    }
                }
            }
        },
        {  // 冰拳艾司
            name: 'bq_ice',
            scale: 1,             // 等比例缩放
            avatar: 'pet/pet86/avatar/avatar.png',
            // shadow: {
            //     offsetX: 93.3,
            //     offsetY: 326.15,
            //     w: 142.2,
            //     h: 49.85
            // },
            shadowCenter: {
                x: 164.4,
                y: 351.05
            },
            skill_animation: {
                skill1: {
                    name: '魔高一丈',
                    path: 'fight/skillAn/dark/nastyPlot/nastyPlot_*.png',
                    len: 30,
                    lockFrame: 20,
                    x: 400,
                    y: 100
                },
                skill2: {
                    name: '恢复性睡眠',
                    path: 'fight/skillAn/mysterious/rest/rest_*.png',
                    len: 25,
                    x: 400,
                    y: 100
                },
                skill3: {
                    name: '冰瀑寒花',
                    path: 'fight/skillAn/ice/blizzard/blizzard_*.png',
                    len: 36,
                    x: -1550,
                    y: -1350
                },
                skill4: {
                    name: '霜之哀伤',
                    path: 'fight/skillAn/ice/sheerCold/sheerCold_*.png',
                    len: 50,
                    x: -1950,
                    y: -1250
                }
            },
            actionAnimation: {
                run: { // 移动动画
                    path: 'pet/pet86/run/run_*.png',
                    len: 18,
                    shadowCenter: {
                        x: 164.4,
                        y: 351.05
                    }
                },
                attack1: { // 攻击动画
                    path: 'pet/pet86/attack1/attack1_*.png',
                    len: 38,
                    stages: [
                        {
                            key: 'stage1',
                            startIdx: 0,
                            endIdx: 25,
                            startX: null,
                            startY: null,
                            targetX: 630,
                            targetY: 500,
                            easePower: 50, // 缓动指数
                            stayFrames: null, // 无停留
                            stayPos: null, // 停留时的固定坐标（null则保持上一帧）
                            // speedScale: 1.2 // stage1：1.2倍速
                            speedScale: 0.1
                        },
                        {
                            key: 'stage2',
                            startIdx: 21,
                            endIdx: 25,
                            startX: 630,
                            startY: 500,
                            targetX: 300,
                            targetY: 400,
                            easePower: 1,
                            stayFrames: null,
                            stayPos: null,
                            speedScale: 1.2 // stage2：0.8倍速（稍慢）
                        },
                        {
                            key: 'stage3',
                            startIdx: 25,
                            endIdx: 34,
                            startX: 300,
                            startY: 400,
                            targetX: 630,
                            targetY: 500,
                            easePower: 5,
                            stayFrames: { start: 33, end: 34 }, // 33~34帧停留
                            stayPos: { x: 630, y: 500 }, // 停留时固定的坐标
                            speedScale: 0.1 // stage3：原速
                        },
                        {
                            key: 'stage4',
                            startIdx: 34,
                            endIdx: 38,
                            startX: 700,
                            startY: 520,
                            targetX: null,
                            targetY: null,
                            easePower: 50,
                            stayFrames: null,
                            stayPos: null,
                            speedScale: 0.1 // stage4：1.5倍速（更快）
                        }
                    ],
                    shadowCenter: {
                        x: 220.1,
                        y: 446.2
                    }
                },
                attack2: { // 攻击动画
                    path: 'pet/pet86/attack2/attack2_*.png',
                    len: 37,
                    stages: [],
                    shadowCenter: {
                        x: 811.1,
                        y: 1204.45
                    }
                },
                hit: { // 暴击动画
                    path: 'pet/pet86/hit/hit_*.png',
                    len: 40,
                    shadowCenter: {
                        x: 384.45,
                        y: 537
                    },
                },
                defense: { // 防御动画
                    path: 'pet/pet86/defense/defense_*.png',
                    len: 4,
                    shadowCenter: {
                        x: 141.6,
                        y: 358.35
                    }
                },
                attributes: { // 提升属性动画
                    path: 'pet/pet86/attributes/attributes_*.png',
                    len: 22,
                    shadowCenter: {
                        x: 165.4,
                        y: 685.85
                    }
                }
            }
        }
        // {  // 冰拳艾司
        //     name: 'bq_ice',
        //     scale: 1,             // 等比例缩放
        //     avatar: 'boss/bq_ice/avatar/avatar.png',
        //     skill_animation: {
        //         skill1: {
        //             name: '魔高一丈',
        //             path: 'fight/skillAn/dark/nastyPlot/nastyPlot_*.png',
        //             len: 30,
        //             x: 400,
        //             y: 100
        //         },
        //         skill2: {
        //             name: '恢复性睡眠',
        //             path: 'fight/skillAn/mysterious/rest/rest_*.png',
        //             len: 25,
        //             x: 400,
        //             y: 100
        //         },
        //         skill3: {
        //             name: '冰瀑寒花',
        //             path: 'fight/skillAn/ice/blizzard/blizzard_*.png',
        //             len: 36,
        //             x: -1550,
        //             y: -1350
        //         },
        //         skill4: {
        //             name: '霜之哀伤',
        //             path: 'fight/skillAn/ice/sheerCold/sheerCold_*.png',
        //             len: 50,
        //             x: -1950,
        //             y: -1250
        //         }
        //     },
        //     actionAnimation: {
        //         entrance: {             // 进场动画
        //             path: 'boss/bq_ice/entrance/entrance_*.png',
        //             len: 31,
        //             offsetX: -15,
        //             offsetY: 2
        //         },
        //         run: { // 移动动画
        //             path: 'boss/bq_ice/run/run_*.png',
        //             len: 18,
        //             offsetX: -105,
        //             offsetY: -7
        //         },
        //         attack: { // 攻击动画
        //             path: 'boss/bq_ice/attack/attack_*.png',
        //             len: 33,
        //             offsetX: 0,
        //             offsetY: 0
        //         },
        //         defense: { // 防御动画
        //             path: 'boss/bq_ice/defense/defense_*.png',
        //             len: 18,
        //             offsetX: -71,
        //             offsetY: -7
        //         },
        //         attributes: { // 提升属性动画
        //             path: 'boss/bq_ice/attributes/attributes_*.png',
        //             len: 24,
        //             offsetX: -51,
        //             offsetY: -7
        //         }
        //     }
        // }
    ],
    boss: [
        {  // 冰拳艾司
            name: 'bq_ice',
            scale: 1,             // 等比例缩放
            skill_animation: {
                skill1: {
                    name: '魔高一丈',
                    path: 'fight/skillAn/dark/nastyPlot/nastyPlot_*.png',
                    lockFrame: 20,
                    len: 30,
                    x: -50,
                    y: 0
                },
                skill2: {
                    name: '恢复性睡眠',
                    path: 'fight/skillAn/mysterious/rest/rest_*.png',
                    len: 25,
                    x: -150,
                    y: -100
                },
                skill3: {
                    name: '冰瀑寒花',
                    path: 'fight/skillAn/ice/blizzard/blizzard_*.png',
                    len: 36,
                    x: -1050,
                    y: -1170
                },
                skill4: {
                    name: '霜之哀伤',
                    path: 'fight/skillAn/ice/sheerCold/sheerCold_*.png',
                    len: 50,
                    x: -1400,
                    y: -1100
                }
            },
            fightAnimation: {
                ApexIce: {
                    path: 'boss/bq_ice/bossFightMovie/ApexIce/ApexIce_*.png',
                    len: 76,
                    x: -920,
                    y: -115
                },
                HalfHp: {
                    path: 'boss/bq_ice/bossFightMovie/HalfHp/HalfHp_*.png',
                    len: 76,
                    x: -890,
                    y: -180
                },
                Opening: {
                    path: 'boss/bq_ice/bossFightMovie/Opening/Opening_*.png',
                    len: 76,
                    x: -935,
                    y: -133
                },
                Powerful: {
                    path: 'boss/bq_ice/bossFightMovie/Powerful/Powerful_*.png',
                    len: 76,
                    x: -920,
                    y: -115
                },
                Stronger: {
                    path: 'boss/bq_ice/bossFightMovie/Stronger/Stronger_*.png',
                    len: 76,
                    x: -920,
                    y: -115
                },
            },
            actionAnimation: {
                entrance: {             // 进场动画
                    path: 'boss/bq_ice/entrance/entrance_*.png',
                    len: 35,
                    shadowCenter: {
                        x: 666.55,
                        y: 784.9
                    }
                },
                run: { // 移动动画
                    path: 'boss/bq_ice/run/run_*.png',
                    len: 18,
                    shadowCenter: {
                        x: 207.4,
                        y: 318.9
                    },
                },
                attack1: { // 攻击动画
                    path: 'boss/bq_ice/attack1/attack1_*.png',
                    len: 37,
                    shadowCenter: {
                        x: 889,
                        y: 1111.05
                    },
                },
                attack2: { // 攻击动画
                    path: 'boss/bq_ice/attack2/attack2_*.png',
                    len: 38,
                    stages: [
                        {
                            key: 'stage1',
                            startIdx: 0,
                            endIdx: 25,
                            startX: null,
                            startY: null,
                            targetX: 630,
                            targetY: 500,
                            easePower: 50, // 缓动指数
                            stayFrames: null, // 无停留
                            stayPos: null, // 停留时的固定坐标（null则保持上一帧）
                            // speedScale: 1.2 // stage1：1.2倍速
                            speedScale: 1.2
                        },
                        {
                            key: 'stage2',
                            startIdx: 25,
                            endIdx: 34,
                            startX: 630,
                            startY: 500,
                            targetX: 700,
                            targetY: 530,
                            easePower: 50,
                            stayFrames: { start: 19, end: 20 }, // 33~34帧停留
                            stayPos: { x: 630, y: 500 }, // 停留时固定的坐标
                            speedScale: 0.01// stage3：原速
                        },
                        {
                            key: 'stage3',
                            startIdx: 21,
                            endIdx: 25,
                            startX: 700,
                            startY: 530,
                            targetX: 300,
                            targetY: 400,
                            easePower: 50,
                            stayFrames: { start: 34, end: 35 },
                            stayPos: { x: 300, y: 400 },
                            speedScale: 0.01 // stage2：0.8倍速（稍慢）
                        },
                        {
                            key: 'stage4',
                            startIdx: 34,
                            endIdx: 38,
                            startX: 300,
                            startY: 400,
                            targetX: null,
                            targetY: null,
                            easePower: 50,
                            stayFrames: null,
                            stayPos: null,
                            speedScale: 0.1 // stage4：1.5倍速（更快）
                        }
                    ],
                    shadowCenter: {
                        x: 225.15,
                        y: 394.05
                    },
                },
                hit: { // 暴击动画
                    path: 'boss/bq_ice/hit/hit_*.png',
                    len: 34,
                    shadowCenter: {
                        x: 342.1,
                        y: 505.75
                    },
                },
                defense: { // 防御动画
                    path: 'boss/bq_ice/defense/defense_*.png',
                    len: 4,
                    shadowCenter: {
                        x: 200.7,
                        y: 320.6
                    }
                },
                attributes: { // 提升属性动画
                    path: 'boss/bq_ice/attributes/attributes_*.png',
                    len: 24,
                    shadowCenter: {
                        x: 209.15,
                        y: 689.8
                    }
                }
            }
        }
    ]
}

// 对齐基准点（所有图片的「右下角」以此为基准）
const ALIGN_POINT = {
    x: 300,  // 基准点 X 坐标
    y: 300   // 基准点 Y 坐标（控制底部对齐）
};

// 宠物图片配置：路径 + 单独 X/Y 偏移（0 表示不偏移）
// const PET_CONFIGS = {
//     attack: {
//         offsetX: 0,
//         offsetY: 0
//     },
//     attributes: {
//         offsetX: -50,
//         offsetY: -9
//     },
//     defense: {
//         offsetX: -71,
//         offsetY: -7
//     },
//     entrance: {
//         offsetX: -15,
//         offsetY: 2
//     },
//     run: {
//         offsetX: -105,
//         offsetY: -7
//     },
// }
// 宠物图片配置：对象形式，包含路径、X/Y偏移和缩放比例
// const PET_CONFIGS = {
//     scale: 0.5,
//     attack: {
//         offsetX: 0,
//         offsetY: 0,
//     },
//     attributes: {
//         offsetX: -50,
//         offsetY: -9,
//     },
//     defense: {
//         offsetX: -71,
//         offsetY: -7,
//     },
//     entrance: {
//         offsetX: -15,
//         offsetY: 2,
//     },
//     run: {
//         offsetX: -105,
//         offsetY: -7,
//     },
// };