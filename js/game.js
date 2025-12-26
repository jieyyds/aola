/**
 * 游戏引擎
 */
class Game {
    constructor() {
        let g = {
            actions: {},                                                  // 注册按键操作
            state: 0,                                                     // 游戏状态值，初始默认为 0
            state_LOADING: 0,                                             // 准备阶段
            state_START: 1,                                               // 开始战斗
            state_RUNNING: 2,                                             // 游戏开始运行
            state_FIGHTNING: 3,                                           // 正在战斗
            state_STOP: 4,                                                // 暂停游戏
            state_PLANTWIN: 5,                                            // 游戏结束，玩家胜利
            state_BOSSWIN: 6,                                             // 游戏结束，对面胜利
            canvas: document.getElementById("canvas"),                    // canvas元素
            context: document.getElementById("canvas").getContext("2d"),  // canvas画布
            audio: document.querySelector(".audio"),                      // 音频
            // fightDownCount: 0,                                         // 战斗倒计时
            fightCounts: 0,                                               // 战斗回合数
            bg: null,                                                     // 背景图
            fight_bg: null,                                               // 战斗背景图
            timer: null,                                                  // 轮询定时器
            fightTimer: null,                                             // 战斗回合定时器
            lastTime: null,                                               // 记录上一帧执行时间，用于控制实际帧率
            currentSkill: null,                                           // 当前玩家选择的技能 / 功能按钮 
            currentBtn: null,                                             // 记录被点击的按钮对象                          
            // isPlayerTurn: true,                                        // 是否到自己回合
            isPauseFightCountDown: false,                                 // 是否停止倒计时
            fps: window._main.fps,                                        // 动画帧数
            pet_life_img: [],                                             // 血量
            pet_life_count: 0,
            fightCountDownImages: [],
            numbersImages: {
                addHp: [],
                hit: [],
                normal: []
            },                                                            // 数字的图片，比如治疗、攻击、暴击        
            fireDrogenImages: [],
            panel: null,                                                  // 面板集合
            // fightNumObj: {                                                // 伤害、加血、暴击数字对象参数
            //     type: '',
            //     val: 0,
            //     offsetY: 13,                                              // y的偏距  
            //     numSpacing: 25,                                           // 28,120分辨率
            //     isDoNumAn: false,                                         // 伤害、加血、暴击数字的显示与隐藏    
            //     // x: 200,
            //     // y: 200
            //     cb: null,                                                 // 扣血回调函数
            //     x: 0,
            //     y: 0
            // },
            fightNumObj: {
                'pets': {
                    animQueue: [
                        //     {
                        //     type: '',
                        //     value: 0,
                        //     isDoNumAn: false,
                        //     numSpacing: 0,
                        //     offsetY: 0,
                        //     x: 0,
                        //     y: 0,
                        //     animState: 'growing1', // 初始阶段
                        //     phaseProgress: 0,
                        //     pauseStartTime: 0,
                        //     yOffset: 0,
                        //     isAnimComplete: false,
                        //     scale: 0.5,
                        //     cb: null,
                        //     animId: null,
                        //     // timestamps: {}
                        // }
                    ]
                },
                'boss': {
                    animQueue: [
                        // {
                        //     type: '',
                        //     value: 0,
                        //     isDoNumAn: false,
                        //     numSpacing: 0,
                        //     offsetY: 0,
                        //     x: 0,
                        //     y: 0,
                        //     animState: 'growing1', // 初始阶段
                        //     phaseProgress: 0,
                        //     pauseStartTime: 0,
                        //     yOffset: 0,
                        //     isAnimComplete: false,
                        //     scale: 0.5,
                        //     cb: null,
                        //     animId: null,
                        //     // timestamps: {}
                        // }
                    ]
                }
            },
            fightNumList: [],                                             // 解决冲突
            hitAn: null,                                                  // 暴击动画对象
            bossLifeAn: [],                                               // boss血条动画对象
            bossPanel: [],                                                // boss的状态面板（含等级，名字，血条）
            missAn: null,                                                 // miss躲开的动画
            fightStatusPanel: [],                                         // 胜利失败的面板
            fightOverAn: {},                                              // 游戏结束的动画 
            fightAn: {},                                                  // 游戏开始的动画                                    
            isFightOver: false,                                           // 标记战斗状态
            isPlayWin: null,                                              // 玩家胜利吗
            currentAttackYabied: null,                                    // 当前被攻击的对象，用于扣伤害用的
            currentYabiClickedIndex: 0,                                   // 被点的亚比框index
            tipViewParams: null,
            msgContent: [],                                               // 存储消息面板内容
            msgBox: MsgBox.new(this),                                    // 消息框对象
            cb: null,
            auPlayOnce: true,
            loadResourceOnce: true,
            commonAn: {},                                                 // 用于存储通用逻辑动画对象
            fightLoad: {
                currentState: 'state1',
                vsOffsetX: 0,
                myOffsetX: 0,
                progressTotal: []                                         // 完成的进度
            },                                                            // 用于存储加载战斗的图片
            currentProgress: 0,
            lastVsProgress: 0,
            lastMyProgress: 0,
            loadAnOver: 5,                                                // 控制加载动画，与战斗动画同步
            preloadLoadFightImagesOver: false,                            // 资源加载完成
            currentFightMovieStatus: 'ApexIce',                           // 当前boss的战斗状态   
            anLock: true,
            currentBossSkill: null,                                        // 当前Boss的技能
            isEscape: false,                                               // 是否逃跑
            isDrawDarkMask: false                                          // 是否绘制黑色的遮罩
        }
        Object.assign(this, g)

        // 侦听当前技能，填充消息框
        // bindVarListener(this, 'currentSkill', () => {
        //     this.fillMsgPanel()
        // })

        // 侦听当前技能，呼出战斗动画
        // bindVarListener(this, 'currentBossSkill', () => {
        //     switch (this.currentBossSkill.type) {
        //         case 'attributes':
        //             _main.boss[0].currentFightMovieStatus = 'HalfHp'
        //     }
        // })
    }

    // 创建，并初始化当前对象
    static new() {
        let g = new this()
        g.init()
        return g
    }

    /**
     * 加载战斗
     */
    // 加载图片资源
    // preloadLoadFightImages() {
    //     return new Promise((resolve, rejected) => {

    //         let g = this,
    //             an = g.commonAn

    //         // 加载战斗的背景动画
    //         an['fightLoadBg'] = Animation.new('fightLoadBg', 2.5)
    //         an['fightLoadBg'].isDoSkillAn = true
    //         // 加载战斗的遮罩
    //         an['fightLoadBgMask'] = Animation.new('fightLoadBgMask', 2.5)
    //         an['fightLoadBgMask'].isDoSkillAn = true

    //         // 加载MyIcon图片
    //         g.fightLoad['myIcon'] = imageFromPath(allImg.myIcon)
    //         // 加载vsIcon图片
    //         g.fightLoad['vsIcon'] = imageFromPath(allImg.vsIcon)

    //         // 加载MyIcon进度条
    //         an['myIconProBar'] = Animation.new('myIconProBar', 2.5)
    //         an['myIconProBar'].isDoSkillAn = true
    //         // 加载vsIcon进度条
    //         an['vsIconProBar'] = Animation.new('vsIconProBar', 2.5)
    //         an['vsIconProBar'].isDoSkillAn = true
    //         resolve()
    //     })
    // }

    /**
     * 加载战斗（加载界面的核心资源）
     */
    // preloadLoadFightImages() {
    //     return new Promise((resolve, rejected) => {
    //         const g = this;
    //         const an = g.commonAn;
    //         // 存储所有异步加载任务的Promise，确保全部完成后再resolve
    //         const loadPromises = [];

    //         try {
    //             // 1. 加载战斗的背景动画（同步操作，直接执行）
    //             an['fightLoadBg'] = Animation.new('fightLoadBg', 2.5);
    //             an['fightLoadBg'].isDoSkillAn = true;
    //             an['fightLoadBgMask'] = Animation.new('fightLoadBgMask', 2.5);
    //             an['fightLoadBgMask'].isDoSkillAn = true;

    //             // 2. 加载MyIcon图片（异步，监听onload）
    //             const loadMyIcon = new Promise((imgResolve) => {
    //                 const img = imageFromPath(allImg.myIcon);
    //                 img.onload = () => {
    //                     g.fightLoad['myIcon'] = img;
    //                     imgResolve();
    //                 };
    //                 img.onerror = (err) => {
    //                     console.error('MyIcon图片加载失败：', err);
    //                     imgResolve(); // 失败也继续，避免卡住
    //                 };
    //             });
    //             loadPromises.push(loadMyIcon);

    //             // 3. 加载vsIcon图片（异步，监听onload）
    //             const loadVsIcon = new Promise((imgResolve) => {
    //                 const img = imageFromPath(allImg.vsIcon);
    //                 img.onload = () => {
    //                     g.fightLoad['vsIcon'] = img;
    //                     imgResolve();
    //                 };
    //                 img.onerror = (err) => {
    //                     console.error('vsIcon图片加载失败：', err);
    //                     imgResolve();
    //                 };
    //             });
    //             loadPromises.push(loadVsIcon);

    //             // 4. 加载MyIcon进度条动画（同步操作，直接执行）
    //             an['myIconProBar'] = Animation.new('myIconProBar', 2.5);
    //             an['myIconProBar'].isDoSkillAn = true;
    //             an['vsIconProBar'] = Animation.new('vsIconProBar', 2.5);
    //             an['vsIconProBar'].isDoSkillAn = true;

    //             // 等待所有异步图片加载完成后，resolve主Promise
    //             Promise.all(loadPromises).then(resolve).catch(rejected);
    //         } catch (err) {
    //             // 捕获同步代码的异常（比如Animation.new失败）
    //             console.error('preloadLoadFightImages执行异常：', err);
    //             rejected(err);
    //         }
    //     });
    // }

    // 绘制战斗前的动画背景

    /**
     * 加载战斗（加载界面的核心资源）
     */
    preloadLoadFightImages() {
        return new Promise((resolve, rejected) => {
            const g = this;
            const an = g.commonAn;
            // 存储所有异步加载任务的Promise，确保全部完成后再resolve
            const loadPromises = [];

            try {
                // 1. 加载战斗的背景动画（同步操作，直接执行）
                an['fightLoadBg'] = Animation.new('fightLoadBg', 2.5);
                an['fightLoadBg'].isDoSkillAn = true;
                an['fightLoadBgMask'] = Animation.new('fightLoadBgMask', 2.5);
                an['fightLoadBgMask'].isDoSkillAn = true;

                // 2. 加载MyIcon图片（异步，监听onload）
                const loadMyIcon = new Promise((imgResolve) => {
                    const img = imageFromPath(allImg.myIcon);
                    img.onload = () => {
                        g.fightLoad['myIcon'] = img;
                        imgResolve();
                    };
                    img.onerror = (err) => {
                        console.error('MyIcon图片加载失败：', err);
                        imgResolve(); // 失败也继续，避免卡住
                    };
                });
                loadPromises.push(loadMyIcon);

                // 3. 加载vsIcon图片（异步，监听onload）
                const loadVsIcon = new Promise((imgResolve) => {
                    const img = imageFromPath(allImg.vsIcon);
                    img.onload = () => {
                        g.fightLoad['vsIcon'] = img;
                        imgResolve();
                    };
                    img.onerror = (err) => {
                        console.error('vsIcon图片加载失败：', err);
                        imgResolve();
                    };
                });
                loadPromises.push(loadVsIcon);

                // 4. 加载MyIcon进度条动画（同步操作，直接执行）
                an['myIconProBar'] = Animation.new('myIconProBar', 2.5);
                an['myIconProBar'].isDoSkillAn = true;
                an['vsIconProBar'] = Animation.new('vsIconProBar', 2.5);
                an['vsIconProBar'].isDoSkillAn = true;

                // 等待所有异步图片加载完成后，resolve主Promise
                Promise.all(loadPromises).then(resolve).catch(rejected);
            } catch (err) {
                // 捕获同步代码的异常（比如Animation.new失败）
                console.error('preloadLoadFightImages执行异常：', err);
                rejected(err);
            }
        });
    }

    drawFightLoadBg() {
        let g = this,
            ctx = g.context,
            an = g.commonAn,
            fightLoadBgAn = an['fightLoadBg'],
            fightLoad = g.fightLoad

        // fightLoadBgAn.isDoSkillAn = true

        // 2. 绘制「填充矩形」fillRect(x, y, width, height)
        // ctx.fillStyle = '#42b983'; // 设置填充颜色（默认黑色）
        // ctx.fillRect(0, 0, 1152, 672); // 起始(x=50,y=50)，宽200，高120

        let config
        if (!fightLoadBgAn.isNeedRepeate) {
            config = {
                isDefault: false,
                // 第四帧加载Icon
                framesCount: 4,
            }
            fightLoadBgAn.anMidCallback = () => {
                fightLoad.isDisplay = true
            }
        } else {
            if (g.currentProgress !== 100) {
                config = {
                    isDefault: false,
                    framesCount: 30,
                }
                fightLoadBgAn.anMidCallback = () => {
                    fightLoadBgAn.imgIdx = 40
                    fightLoadBgAn.anMidCallback = null
                }
            }
        }

        if (fightLoadBgAn.imgIdx === 40) {
            fightLoadBgAn.isNeedRepeate = true
        }

        // 如果资源加载进度是100那么就结束，否则就停留动画
        if (g.currentProgress === 100) {
            fightLoadBgAn.animationCallback = () => {
                g.state = g.state_FIGHTNING
                // 开始战斗
                g.startFight()
                // 加载战斗音乐
                g.preloadAudio()
                g.loadAnOver = 0
            }
        }

        fightLoadBgAn.x = -37
        fightLoadBgAn.y = -167
        fightLoadBgAn.draw(ctx, false, config)
    }

    // 绘制战斗前的动画背景
    drawFightLoadBgMask() {
        let g = this,
            ctx = g.context,
            an = g.commonAn,
            fightLoadBgMask = an['fightLoadBgMask'],
            fightLoad = g.fightLoad

        // let config = {
        //     isDefault: false,
        //     // 第四帧加载Icon
        //     framesCount: 4,
        // }
        fightLoadBgMask.anMidCallback = () => {
            fightLoad.isDisplay = true
        }

        fightLoadBgMask.animationCallback = () => {
        }
        fightLoadBgMask.x = 0
        fightLoadBgMask.y = 0
        fightLoadBgMask.draw(ctx)
    }

    // 进入战斗加载页再加载资源
    // preFightResource(onProgress) {
    //     const g = this;

    //     onProgress(0);

    //     const nonCoreTasks = [
    //         { task: (cb) => g.preloadFightImages(cb), weight: 80, isLargeTask: true },
    //         { task: () => g.preloadSkillText(), weight: 20, isLargeTask: false }
    //     ];
    //     let largeTaskProgress = 0;
    //     let smallTaskDone = false;

    //     const calcProgress = () => {
    //         const largeContrib = 80 * (largeTaskProgress / 100);
    //         const smallContrib = smallTaskDone ? 20 : 0;
    //         return Math.floor(largeContrib + smallContrib);
    //     };

    //     const wrappedTasks = nonCoreTasks.map(({ task, isLargeTask }) => {
    //         return new Promise((resolve) => {
    //             if (isLargeTask) {
    //                 task((progress) => {
    //                     largeTaskProgress = progress;
    //                     onProgress(calcProgress());
    //                 }).then(resolve);
    //             } else {
    //                 task().then(() => {
    //                     smallTaskDone = true;
    //                     onProgress(calcProgress());
    //                     resolve();
    //                 });
    //             }
    //         });
    //     });

    //     return Promise.all(wrappedTasks).then(() => onProgress(100));
    // }

    // 绘制加载动画，根据资源加载进度决定多少帧
    // async drawProgressBar(x, y, isVsIcon = true) {
    //     let g = this,
    //         an = g.commonAn,
    //         ctx = g.context,
    //         // progressTotal = g.fightLoad.progressTotal,
    //         myIconProBarImg = an['myIconProBar'].images,
    //         vsIconProBarImg = an['vsIconProBar'].images

    //     if (g.loadResourceOnce) {
    //         await g.preFightResource((currentProgress) => {
    //             g.currentProgress = currentProgress
    //             // progressTotal.push(currentProgress)
    //             g.loadResourceOnce = false
    //         });
    //     }
    //     if (vsIconProBarImg.length === 0 || vsIconProBarImg.length === 0) return

    //     let index
    //     if (isVsIcon) {

    //         index = Math.max(1, Math.min(vsIconProBarImg.length - 1, Math.floor(g.currentProgress / 2) - g.loadAnOver))

    //         if (!vsIconProBarImg[index].complete) return
    //         ctx.drawImage(vsIconProBarImg[index], x, y)

    //         if (g.currentProgress === 100 && g.loadAnOver !== 0) {
    //             drawCommonText(ctx, g.lastVsProgress, x + 197, y - 8)
    //         } else {
    //             drawCommonText(ctx, g.currentProgress, x + 197, y - 8)
    //             g.lastVsProgress = g.currentProgress
    //         }
    //     } else {
    //         index = Math.max(1, Math.min(myIconProBarImg.length - 1, Math.floor(g.currentProgress / 2) - g.loadAnOver))

    //         if (!myIconProBarImg[index].complete) return

    //         ctx.drawImage(myIconProBarImg[index], x, y)

    //         if (g.currentProgress === 100 && g.loadAnOver !== 0) {
    //             drawCommonText(ctx, g.lastMyProgress, x - 16, y - 8)
    //         } else {
    //             drawCommonText(ctx, g.currentProgress, x - 16, y - 8)
    //             g.lastMyProgress = g.currentProgress
    //         }
    //     }

    //     // vsIconProBar.animationCallback = () => {
    //     // }
    //     // vsIconProBar.x = 0
    //     // vsIconProBar.y = 0
    //     // vsIconProBar.draw(ctx)

    //     // myIconProBar.animationCallback = () => {
    //     // }
    //     // myIconProBar.x = 0
    //     // myIconProBar.y = 40
    //     // myIconProBar.draw(ctx)

    // }

    preFightResource(onProgress) {
        const g = this;

        onProgress(0);

        // 新增：前置任务的进度（占10%权重）
        let preTaskDone = false;
        // 原有任务权重调整：80→72，20→18（总90%），前置任务10%
        const nonCoreTasks = [
            // 任务0：战斗加载界面核心资源（占10%）
            { task: () => g.preloadLoadFightImages(), weight: 10, isLargeTask: false },
            // 任务1：战斗图片（占72% = 80%*90%）
            { task: (cb) => g.preloadFightImages(cb), weight: 72, isLargeTask: true },
            // 任务2：技能文本（占18% = 20%*90%）
            { task: () => g.preloadSkillText(), weight: 18, isLargeTask: false }
        ];
        let largeTaskProgress = 0;
        // 记录各小任务的完成状态
        const smallTaskDoneMap = {
            preLoad: false,
            skillText: false
        };

        const calcProgress = () => {
            // 大任务贡献：72% * (largeTaskProgress/100)
            const largeContrib = 72 * (largeTaskProgress / 100);
            // 小任务贡献：10%（preLoad） + 18%（skillText）
            const preContrib = smallTaskDoneMap.preLoad ? 10 : 0;
            const skillContrib = smallTaskDoneMap.skillText ? 18 : 0;
            return Math.min(Math.floor(largeContrib + preContrib + skillContrib), 80);
        };

        const wrappedTasks = nonCoreTasks.map(({ task, weight, isLargeTask }, index) => {
            return new Promise((resolve) => {
                if (isLargeTask) {
                    // 大任务：preloadFightImages
                    task((progress) => {
                        largeTaskProgress = progress;
                        const currentProgress = calcProgress();
                        onProgress(currentProgress);
                    }).then(resolve);
                } else {
                    // 小任务：preloadLoadFightImages（index=0）或 preloadSkillText（index=2）
                    Promise.race([
                        task(),
                        new Promise((resolve) => setTimeout(resolve, 3000))
                    ]).then(() => {
                        if (index === 0) {
                            smallTaskDoneMap.preLoad = true;
                        } else {
                            smallTaskDoneMap.skillText = true;
                        }
                        const currentProgress = calcProgress();
                        onProgress(currentProgress);
                        resolve();
                    });
                }
            });
        });

        return Promise.all(wrappedTasks).then(() => {
            onProgress(100);
        }).catch((err) => {
            console.error('资源加载失败：', err);
            onProgress(100);
        });
    }


    /**
     * 绘制进度条（异步）
     * @param {number} x - 绘制x坐标
     * @param {number} y - 绘制y坐标
     * @param {boolean} [isVsIcon=true] - 是否是VS类型的进度条
     */
    drawProgressBar(x, y, isVsIcon = true) {
        const g = this;
        const an = g.commonAn;
        const ctx = g.context;
        // 常量提取：进度分割系数、默认加载动画偏移量
        const PROGRESS_DIVISOR = 2;
        const DEFAULT_LOAD_AN_OVER = g.loadAnOver ?? 0; // 兜底处理未定义的情况

        // 1. 首次加载资源（仅执行一次）
        if (g.loadResourceOnce) {
            try {
                g.preFightResource((currentProgress) => {
                    // 限制进度在0-100范围内
                    g.currentProgress = Math.max(0, Math.min(100, currentProgress));
                    // 仅在首次回调时设置为false，避免多次赋值（若回调是进度更新，可保留此逻辑）
                    // 若preFightResource是一次性加载完成，可移到await外部
                    g.loadResourceOnce = false;
                });
            } catch (error) {
                console.error('进度条资源加载失败：', error);
                g.loadResourceOnce = false; // 防止重复加载失败卡死
                return;
            }
        }

        // 2. 获取对应进度条图片数组，并做空值校验
        const [imgArr, textXOffset, progressKey] = isVsIcon
            ? [an['vsIconProBar']?.images || [], 197, 'lastVsProgress']
            : [an['myIconProBar']?.images || [], -16, 'lastMyProgress'];

        // 图片数组为空时直接返回
        if (imgArr.length === 0) {
            console.warn(`进度条图片数组为空（${isVsIcon ? 'vsIconProBar' : 'myIconProBar'}）`);
            return;
        }

        // 3. 计算进度对应的图片索引
        // 限制currentProgress存在且为数字，兜底处理
        const currentProgress = typeof g.currentProgress === 'number' ? g.currentProgress : 0;
        const rawIndex = Math.floor(currentProgress / PROGRESS_DIVISOR) - DEFAULT_LOAD_AN_OVER;
        // 限制索引在1到图片数组长度-1之间（边界处理）
        const index = Math.max(1, Math.min(imgArr.length - 1, rawIndex));

        // 4. 图片加载状态判断（包含加载失败的情况）
        const img = imgArr[index];
        if (!img) {
            console.warn(`进度条图片索引${index}不存在`);
            return;
        }

        // 图片未加载完成或加载失败时，跳过绘制
        if (!img.complete || img.naturalWidth === 0) {
            return;
        }

        // 5. 绘制进度条图片
        ctx.drawImage(img, x, y);

        // 6. 绘制进度文本
        let displayProgress;
        if (currentProgress === 100 && DEFAULT_LOAD_AN_OVER !== 0) {
            // 进度100且有动画偏移时，显示缓存的进度
            displayProgress = g[progressKey] ?? 100;
        } else {
            // 否则显示当前进度，并缓存
            displayProgress = currentProgress;
            g[progressKey] = displayProgress;
        }
        // 计算文本最终x坐标
        const textX = x + textXOffset;
        drawCommonText(ctx, displayProgress, textX, y - 8);
    }

    // 绘制战斗的Icon图片
    drawIcon() {
        let g = this,
            ctx = g.context,
            fightLoad = g.fightLoad,
            an = g.commonAn,
            myIconProBar = an['myIconProBar'],
            vsIconProBar = an['vsIconProBar']

        // 如果未加载完成则不能进入
        if (!g.preloadLoadFightImagesOver) return

        // 由开始加载动画而定
        if (fightLoad.isDisplay) {
            // 开始位置
            ctx.save()
            // ctx.filter = 'grayscale(80%)';
            ctx.filter = 'brightness(1)';


            // 1. 定义缓动函数（二次减速：先快后慢）
            function easeOutQuad(t, b, c, d) {
                t /= d;
                return -c * t * (t - 2) + b;
            }

            // 2. 初始化缓动配置（新增匀速阶段帧率控制）
            if (!fightLoad.easeConfig) {
                fightLoad.easeConfig = {
                    // vsIcon：单向向左到70后停止
                    vsTargetPositions: [190, 115, 90, 75, 72, 70, 70],
                    // myIcon：第一段360→715（缓动），第二段715→735（慢速匀速）
                    myFirstStageTargets: [600, 680, 710, 715], // 第一段缓动目标
                    mySecondStageStart: 715, // 第二段起始位置
                    mySecondStageEnd: 735, // 第二段结束位置
                    mySecondStageStep: 3, // 每次移动步长（保持5不变）
                    mySecondStageFrameGap: 3, // 匀速阶段：每3帧移动一次（数值越大越慢，默认3）
                    mySecondStageCurrentFrame: 0, // 匀速阶段帧计数器
                    currentStateIndex: 0,
                    startStep: 0,
                    stepsPerState: 7, // 第一段缓动步数（控制先快后慢）
                    startVsX: 360,
                    startMyX: 360,
                    vsCompleted: false,
                    myCompleted: false
                };
                fightLoad.vsOffsetX = 360 - fightLoad.easeConfig.startVsX;
                fightLoad.myOffsetX = fightLoad.easeConfig.startMyX - 360;
                fightLoad.currentState = 'state1';
            }

            // 3. 核心移动逻辑
            let finalX1, finalX2;

            // ===== vsIcon 逻辑：到70后停止 =====
            if (!fightLoad.easeConfig.vsCompleted) {
                const { vsTargetPositions, currentStateIndex, stepsPerState } = fightLoad.easeConfig;
                const currentStep = fightLoad.easeConfig.startStep;
                const stateStep = currentStep % stepsPerState;

                const prevVsX = currentStateIndex === 0 ? fightLoad.easeConfig.startVsX : vsTargetPositions[currentStateIndex - 1];
                const targetVsX = vsTargetPositions[currentStateIndex];

                finalX1 = easeOutQuad(stateStep, prevVsX, targetVsX - prevVsX, stepsPerState);


                // 到达70停止
                if (finalX1 <= 70) {
                    finalX1 = 70;
                    fightLoad.easeConfig.vsCompleted = true;
                }

            } else {
                finalX1 = 70;
            }

            // ===== myIcon 逻辑：缓动→慢速匀速 =====
            if (!fightLoad.easeConfig.myCompleted) {
                const {
                    myFirstStageTargets, mySecondStageStart, mySecondStageEnd,
                    mySecondStageStep, mySecondStageFrameGap
                } = fightLoad.easeConfig;
                const currentStep = fightLoad.easeConfig.startStep;
                const stateStep = currentStep % fightLoad.easeConfig.stepsPerState;

                // 第一段：360→715（缓动）
                if (fightLoad.easeConfig.currentStateIndex < myFirstStageTargets.length - 1) {
                    const prevMyX = fightLoad.easeConfig.currentStateIndex === 0 ? fightLoad.easeConfig.startMyX : myFirstStageTargets[fightLoad.easeConfig.currentStateIndex - 1];
                    const targetMyX = myFirstStageTargets[fightLoad.easeConfig.currentStateIndex];

                    finalX2 = easeOutQuad(stateStep, prevMyX, targetMyX - prevMyX, fightLoad.easeConfig.stepsPerState);


                    // 到达715进入第二段
                    if (finalX2 >= mySecondStageStart) {
                        finalX2 = mySecondStageStart;
                    }

                } else {
                    // 第二段：715→735（慢速匀速：每N帧移动5）
                    finalX2 = fightLoad.easeConfig.mySecondStageStart; // 初始值为715

                    // 帧计数器递增，达到间隔才移动
                    fightLoad.easeConfig.mySecondStageCurrentFrame++;
                    if (fightLoad.easeConfig.mySecondStageCurrentFrame >= mySecondStageFrameGap) {
                        // 计算已移动次数（避免超界）
                        const maxMoveTimes = Math.floor((mySecondStageEnd - mySecondStageStart) / mySecondStageStep);
                        const movedTimes = Math.floor(fightLoad.easeConfig.mySecondStageCurrentFrame / mySecondStageFrameGap);

                        finalX2 = mySecondStageStart + (movedTimes * mySecondStageStep);


                        // 到达735停止
                        if (finalX2 >= mySecondStageEnd) {
                            finalX2 = mySecondStageEnd;
                            fightLoad.easeConfig.myCompleted = true;
                        }
                    }
                }

            } else {
                finalX2 = 735;
            }

            // ===== 自动切换state =====
            const { currentStateIndex, stepsPerState } = fightLoad.easeConfig;
            const currentStep = fightLoad.easeConfig.startStep;
            if (currentStep % stepsPerState === stepsPerState - 1 && !fightLoad.easeConfig.vsCompleted) {
                if (currentStateIndex < fightLoad.easeConfig.vsTargetPositions.length - 1) {
                    fightLoad.easeConfig.currentStateIndex++;
                    fightLoad.currentState = `state${fightLoad.easeConfig.currentStateIndex + 1}`;
                }
            }

            // 第一段完成后固定state5，匀速阶段保持state5
            if (fightLoad.easeConfig.currentStateIndex >= fightLoad.easeConfig.myFirstStageTargets.length - 1 && !fightLoad.easeConfig.myCompleted) {
                fightLoad.currentState = 'state5';
            }

            // 全部完成后固定state7
            if (fightLoad.easeConfig.myCompleted) {
                fightLoad.currentState = 'state7';
            }

            // ===== 步数递增（仅缓动阶段需要） =====
            if (!fightLoad.easeConfig.myCompleted && fightLoad.easeConfig.currentStateIndex < fightLoad.easeConfig.myFirstStageTargets.length - 1) {
                fightLoad.easeConfig.startStep++;
            }

            // ===== 绘制逻辑 =====
            ctx.save();
            // 绘制vsIcon
            ctx.filter = fightLoad.currentState === 'state1' || fightLoad.currentState === 'state2' ? 'brightness(0.5)' : 'brightness(1)';
            ctx.drawImage(fightLoad.vsIcon, finalX1, 210.5);
            // 绘制boss名称
            // 确保文字和图片同步
            if (fightLoad.vsIcon.complete) {
                // 绘制vsIcon的进度条
                g.drawProgressBar(finalX1 + 77, 210.5 + 193.8)
                drawCommonText(ctx, _main.boss[0].name, finalX1 + 95.55, 210.5 + 183)
            }

            ctx.restore();

            ctx.save();
            // 绘制myIcon
            ctx.filter = fightLoad.currentState === 'state1' || fightLoad.currentState === 'state2' ? 'brightness(0.5)' : 'brightness(1)';
            ctx.drawImage(fightLoad.myIcon, finalX2, 210.5);
            // 绘制进度title
            // 绘制奥拉名称
            // 确保文字和图片同步
            if (fightLoad.myIcon.complete) {
                // 绘制myIcon的进度条
                g.drawProgressBar(finalX2 + 58, 210.5 + 193.2, false)
                drawCommonText(ctx, '杰', finalX2 + 120.55, 210.5 + 183)
            }
            ctx.restore();

            // 重置filter
            ctx.filter = 'none';

            // g.drawProgressBar()

            // vsIconProBar.animationCallback = () => {
            // }
            // vsIconProBar.x = 0
            // vsIconProBar.y = 0
            // vsIconProBar.draw(ctx)

            // myIconProBar.animationCallback = () => {
            // }
            // myIconProBar.x = 0
            // myIconProBar.y = 40
            // myIconProBar.draw(ctx)

            // let finalX1 = 360 - fightLoad.vsOffsetX
            // let finalX2 = 360 + fightLoad.myOffsetX

            // // if (finalX1 <= 70) {
            // //     ctx.restore();
            // //     ctx.drawImage(fightLoad.vsIcon, 70, 210.5)
            // // } else {
            // //     ctx.filter = 'brightness(0.5)';
            // //     ctx.drawImage(fightLoad.vsIcon, finalX1, 210.5)
            // // }

            // if (finalX2 >= 735) {
            //     ctx.restore();
            //     ctx.drawImage(fightLoad.myIcon, 735, 210.5)
            // } else {
            //     ctx.filter = 'brightness(0.5)';
            //     ctx.drawImage(fightLoad.myIcon, finalX2, 210.5)
            // }
            // if (fightLoad.currentState === 'state1') {
            //     // fightLoad.vsOffsetX += 40
            //     // fightLoad.myOffsetX += 80
            //     ctx.filter = 'brightness(0.5)';
            //     fightLoad.currentState = 'state2'
            //     ctx.drawImage(fightLoad.vsIcon, 190, 210.5)
            //     ctx.drawImage(fightLoad.myIcon, 600, 210.5)
            // } else if (fightLoad.currentState === 'state2') {
            //     ctx.drawImage(fightLoad.vsIcon, 115, 210.5)
            //     ctx.drawImage(fightLoad.myIcon, 680, 210.5)
            // } else if (fightLoad.currentState === 'state3') {
            //     ctx.filter = 'brightness(1)';
            //     ctx.drawImage(fightLoad.vsIcon, 90, 210.5)
            //     ctx.drawImage(fightLoad.myIcon, 710, 210.5)
            // } else if (fightLoad.currentState === 'state4') {
            //     ctx.drawImage(fightLoad.vsIcon, 70, 210.5)
            //     ctx.drawImage(fightLoad.myIcon, 730, 210.5)
            // } else if (fightLoad.currentState === 'state5') {
            //     ctx.drawImage(fightLoad.vsIcon, 85, 210.5)
            //     ctx.drawImage(fightLoad.myIcon, 718, 210.5)
            // } else if (fightLoad.currentState === 'state6') {
            //     ctx.drawImage(fightLoad.vsIcon, 70, 210.5)
            //     ctx.drawImage(fightLoad.myIcon, 715, 210.5)
            // } else if (fightLoad.currentState === 'state7') {
            //     ctx.drawImage(fightLoad.vsIcon, 70, 210.5)
            //     // 每次加5
            //     ctx.drawImage(fightLoad.myIcon, 735, 210.5)
            // }
            // ctx.restore()

            // 最终位置
            // ctx.drawImage(fightLoad.vsIcon, 70, 210.5)
            // ctx.drawImage(fightLoad.myIcon, 735, 210.5)
        }
    }

    // ------------------------------分割线---------------------------------------------

    /**
     * 正在战斗
     */
    // 清除当前游戏定时器
    clearGameTimer() {
        let g = this
        clearInterval(g.timer)
    }

    // 更换音频
    changeAudio(src, isLoop = false) {
        let g = this,
            au = g.audio
        au.pause();
        au.currentTime = 0; // 重置播放位置
        au.oncanplaythrough = null; // 清除旧加载事件
        au.onerror = null; // 清除旧错误事件
        if (isLoop) {
            au.loop = true
        } else {
            au.loop = false
        }
        au.src = src
        au.load();
        au.autoplay = true
    }

    /**'
     * 加载音频
     */
    preloadAudio() {
        return new Promise((resolve, reject) => {
            let g = this

            // 播放战斗背景歌
            g.changeAudio(allAudio.oldFightAu, true)
            // g.audio.addEventListener('ended', () => {
            // });

            // 得放行才行
            resolve()
        })
    }

    /**
     * 提前将图片资源加载到内存当中，动画就不会卡顿
     */
    // 页面初始化时执行
    // preloadFightImages() {
    //     let g = this
    //     for (let i = 1; i <= 306; i++) {
    //         g.fightCountDownImages[i] = imageFromPath(allImg.fight_count_down.replace(/\*/, i)); // 索引对应图片序号
    //     }

    //     // 加载场景和战斗背景
    //     g.bg = imageFromPath(allImg.bg)
    //     g.fight_bg = imageFromPath(allImg.fight_bg)
    // }

    preloadFightImages(innerProgressCallback) {
        return new Promise((resolve) => {
            const g = this;
            const modules = [
                {
                    name: '倒计时图', count: 306, load: () => {
                        for (let i = 1; i <= 306; i++) {
                            g.fightCountDownImages[i] = imageFromPath(allImg.fight_count_down.replace(/\*/, i));
                        }
                    }
                },
                {
                    name: '背景图', count: 2, load: () => {
                        g.bg = imageFromPath(allImg.bg);
                        g.fight_bg = imageFromPath(allImg.fight_bg);
                    }
                },
                {
                    name: '血量图', count: 100, load: () => {
                        for (let i = 1; i <= 100; i++) {
                            g.pet_life_img[i] = imageFromPath(allImg.pet_life_img_url.replace(/\*/, i));
                        }
                    }
                },
                {
                    name: '数字图', count: 33, load: () => {
                        const numberTypes = ['addHp', 'hit', 'normal'];
                        numberTypes.forEach(type => {
                            for (let i = 0; i < 10; i++) {
                                g.numbersImages[type][i] = imageFromPath(allImg.numbers[type].replace(/\*/, i));
                            }
                            g.numbersImages[type][10] = imageFromPath(allImg.numbers[type].replace(/\*/, 'prefix'));
                        });
                    }
                },
                {
                    name: 'boss面板', count: 2, load: () => {
                        g.bossPanel[0] = imageFromPath(allImg.boss_panel_img_url.replace(/\*/, '1'));
                        g.bossPanel[1] = imageFromPath(allImg.boss_panel_img_url.replace(/\*/, '2'));
                    }
                },
                {
                    name: '状态面板', count: 4, load: () => {
                        g.fightStatusPanel['win'] = imageFromPath(allImg.winPanel);
                        g.fightStatusPanel['winLogo'] = imageFromPath(allImg.winLogo);
                        g.fightStatusPanel['lose'] = imageFromPath(allImg.losePanel);
                        g.fightStatusPanel['msgPanel'] = imageFromPath(allImg.msgPanel);
                    }
                },
                {
                    name: '动画对象', count: 1, load: () => {
                        g.missAn = Animation.new('miss');
                        g.hitAn = Animation.new('hit');
                        g.bossLifeAn = Animation.new('bossLife');
                        g.fightOverAn['win'] = Animation.new('win', 3);
                        g.fightOverAn['winWait'] = Animation.new('winWait', 3);
                        g.fightOverAn['winStar'] = Animation.new('winStar', 3);
                        g.fightOverAn['lose'] = Animation.new('lose', 1.5);
                        g.fightOverAn['failEffect'] = Animation.new('failEffect', 2);
                        g.fightAn['show'] = Animation.new('petShow', 2.1);
                        g.fightAn['switchPet'] = Animation.new('switchPet', 2.1);
                        g.fightAn['revertHp'] = Animation.new('revertHp', 2);
                        g.fightAn['escapeAn'] = Animation.new('escapeAn', 2);
                        g.fightAn['catchableAn'] = Animation.new('catchableAn', 2.1);
                    }
                },
                {
                    name: '异常动画对象', count: 1, load: () => {
                    }
                }
            ];

            // 模拟进度：按模块逐个加载，每加载完一个模块更新一次进度
            let completedModules = 0;
            const totalModules = modules.length;

            // 逐个加载模块（模拟进度更新）
            const loadNextModule = () => {
                if (completedModules >= totalModules) {
                    innerProgressCallback?.(100); // 最后更新为100%
                    resolve();
                    return;
                }
                // 加载当前模块
                const module = modules[completedModules];
                module.load();
                completedModules++;
                // 计算当前进度（按模块数占比）
                const progress = Math.round((completedModules / totalModules) * 100);
                innerProgressCallback?.(progress); // 传递进度
                // 延迟加载下一个模块（模拟真实加载耗时，避免进度跳满）
                setTimeout(loadNextModule, 100); // 每100ms加载一个模块，可调整速度
            };

            // 开始加载第一个模块
            loadNextModule();
        });
    }

    // preloadFightImages() {
    //     return new Promise((resolve, reject) => {
    //         let g = this;
    //         let loadedCount = 0;
    //         const totalImages = 306; // 306张倒计时图 + 2张背景图

    //         // 加载倒计时图片
    //         for (let i = 1; i <= 306; i++) {
    //             g.fightCountDownImages[i] = imageFromPath(allImg.fight_count_down.replace(/\*/, i)); // 索引对应图片序号
    //         }

    //         // 加载背景图
    //         g.bg = imageFromPath(allImg.bg)
    //         g.fight_bg = imageFromPath(allImg.fight_bg)

    //         // 加载血量图片
    //         for (let i = 1; i <= 100; i++) {
    //             g.pet_life_img[i] = imageFromPath(allImg.pet_life_img_url.replace(/\*/, i))
    //         }

    //         // 加载伤害数字图片
    //         for (let i = 0; i < 10; i++) {
    //             g.numbersImages.addHp[i] = imageFromPath(allImg.numbers.addHp.replace(/\*/, i))
    //             g.numbersImages.hit[i] = imageFromPath(allImg.numbers.hit.replace(/\*/, i))
    //             g.numbersImages.normal[i] = imageFromPath(allImg.numbers.normal.replace(/\*/, i))
    //         }
    //         g.numbersImages.addHp[10] = imageFromPath(allImg.numbers.addHp.replace(/\*/, 'prefix'))
    //         g.numbersImages.hit[10] = imageFromPath(allImg.numbers.hit.replace(/\*/, 'prefix'))
    //         g.numbersImages.normal[10] = imageFromPath(allImg.numbers.normal.replace(/\*/, 'prefix'))
    //         // g.numbersImages.normal['prefix'] = imageFromPath(allImg.numbers.normal.replace(/\*/, 'prefix'))

    //         // 加载面板
    //         // g.panel = imageFromPath(allImg.buttons.props.panel)

    //         // 加载miss动画对象
    //         g.missAn = Animation.new('miss')

    //         // 加载暴击动画图片
    //         g.hitAn = Animation.new('hit')

    //         // 加载boss面板
    //         g.bossPanel[0] = imageFromPath(allImg.boss_panel_img_url.replace(/\*/, '1'))
    //         g.bossPanel[1] = imageFromPath(allImg.boss_panel_img_url.replace(/\*/, '2'))

    //         // 加载血条动画图片 
    //         g.bossLifeAn = Animation.new('bossLife')

    //         // 加载胜利和失败图片
    //         // 1. 加载面板
    //         g.fightStatusPanel['win'] = imageFromPath(allImg.winPanel)
    //         g.fightStatusPanel['winLogo'] = imageFromPath(allImg.winLogo)
    //         g.fightStatusPanel['lose'] = imageFromPath(allImg.losePanel)

    //         // 2. 加载胜利和失败动画
    //         g.fightOverAn['win'] = Animation.new('win', 3)
    //         g.fightOverAn['winWait'] = Animation.new('winWait', 3)
    //         g.fightOverAn['winStar'] = Animation.new('winStar', 3)
    //         g.fightOverAn['lose'] = Animation.new('lose', 1.5)

    //         // 加载失败退场动画
    //         g.fightOverAn['failEffect'] = Animation.new('failEffect', 2)

    //         // 加载成功进场动画
    //         g.fightAn['show'] = Animation.new('petShow', 2.1)

    //         // 加载成功退场动画
    //         g.fightAn['switchPet'] = Animation.new('switchPet', 2.1)

    //         // 加载消息面板
    //         g.fightStatusPanel['msgPanel'] = imageFromPath(allImg.msgPanel)

    //         // TODO
    //         resolve()
    //     });
    // }

    /**
     * 加载文字
     */
    // 加载自定义字体
    // preloadSkillText() {
    //     const font = new FontFace('CustomSong', `url(${allImg.fonts.skill_font})`);
    //     // 加载字体并应用
    //     font.load().then((loadedFont) => {
    //         document.fonts.add(loadedFont);
    //     }).catch((error) => {
    //         console.error('字体加载失败:', error);
    //     });
    // }
    preloadSkillText() {
        // 返回Promise，让外部可以知道字体何时加载完成
        return new Promise((resolve, reject) => {
            const font = new FontFace('CustomSong', `url(${allImg.fonts.skill_font})`);

            font.load()
                .then((loadedFont) => {
                    document.fonts.add(loadedFont);
                    // 等待字体真正可用
                    document.fonts.ready.then(() => {
                        console.log('字体加载并准备就绪');
                        resolve(); // 通知加载完成
                    });
                })
                .catch((error) => {
                    console.error('字体加载失败:', error);
                    reject(error); // 通知加载失败
                });
        });
    }

    /**
     * 播放音频
     * 统一处理
     */
    switchPlayAu() {
        let g = this

        if (g.isFightOver) {
            // 如果boss挂了，则玩家胜利
            if (_main.boss[0].isDel) {
                if (g.auPlayOnce) {
                    // 播放胜利之歌
                    g.changeAudio(allAudio.fightWinAu)
                    g.auPlayOnce = false
                }
            }
            // 我方亚比阵亡或者逃跑
            if (g.isPetsDel() || g.isEscape) {
                if (g.auPlayOnce) {
                    // 播放失败之歌
                    g.changeAudio(allAudio.fightLoseAu)
                    g.auPlayOnce = false
                }
            }
        }
    }

    /**
     * 计算闪避和暴击
     * 因为是在做动画之前计算，如果暴击则亚比模型做暴击动画
     * @param {} skill 
     * @returns 
     */
    handleMissAndHit(skill) {
        if (skill === "yabi" || skill.type === 'attributes' || Object.hasOwn(skill, 'btnType')) return

        let game = this,
            currentAttackYabi = skill.triggerPet.currentAttackYabi

        // 暴击率为25%
        // 暴击率（范围 0~1，例如 0.1 表示10%）
        let random = Math.random()
        let hitRate = 0.25
        // 闪避率
        let missRate = 0.1
        // 先重置，要不然暴击了还出现miss
        skill.isMiss = false
        skill.isHit = false
        let isMiss = random <= missRate
        let isHit = random <= hitRate
        let fightNumObj
        // let dmgMultipliers
        // let isHit = true
        // 如果是闪避则做动画然后结束函数
        if (isMiss) {
            // game.fightNumObj[type].animQueue.type = 'miss'
            // 技能闪避
            skill.isMiss = true
            // game.fightNumList.push(game.fightNumObj)
            return
        }

        // 设置倍数和currentAttackYabi
        // 不可以用_main.isPlayerTurn判断当前回合攻击者是谁
        // if (_main.isPlayerTurn) {
        //     // 获取关系倍数
        //     dmgMultipliers = AttributesUtils.getDamageMultipliers('attack', _main.pets[0].attriType, _main.pets[0].currentAttackYabi.attriType)
        // } else {
        //     // 获取关系倍数
        //     dmgMultipliers = AttributesUtils.getDamageMultipliers('attack', _main.boss[0].attriType, _main.boss[0].currentAttackYabi.attriType)
        // }
        // // 倍数关系
        // skill.dmgMultipliers = dmgMultipliers

        if (isHit) {
            skill.isHit = true
            // 绘制伤害数字,需要根据位置判断
            fightNumObj = {
                type: 'hit',
                numSpacing: 28,
                // isDoNumAn: true,
                offsetY: 0,
                x: 0,
                y: 0
            }

            // 这里不能赋值暴击位置，出招的时候一次， drawSkillAn结束的时候boss就执行了
        } else {
            skill.isHit = false
            // 绘制伤害数字,需要根据位置判断
            fightNumObj = {
                type: 'normal',
                numSpacing: 20,
                // isDoNumAn: true,
                offsetY: 0,
                x: 0,
                y: 0
            }
        }

        switch (currentAttackYabi.type) {
            case 'pets':
                fightNumObj.x = 728
                fightNumObj.y = 395
                break;
            case 'boss':
                fightNumObj.x = 250
                fightNumObj.y = 200
                break
        }

        // 调整暴击位置
        if (isHit) {
            switch (currentAttackYabi.type) {
                case 'boss':
                    // boss的数字位置
                    fightNumObj.x = 200
                    fightNumObj.y = 250
                    break;
            }
        }

        skill.fightNumObj = fightNumObj
    }

    /**
     * 亚比伤害计算函数
     * @param {Object} attacker 攻击方属性
     * @param {number} attacker.level 攻击方等级
     * @param {number} attacker.attackVal 攻击值（物攻）
     * @param {number} attacker.specialAttack 特攻值
     * @param {Object} defender 防御方属性
     * @param {number} defender.defenseVal 防御值（物防）
     * @param {number} defender.specialDefend 特防值
     * @param {Object} skill 技能配置
     * @param {string} skill.attackType 攻击类型（'physical'=物攻 | 'special'=特攻）
     * @param {number} skill.power 技能威力（默认100）
     * @param {Object} options 额外配置
     * @param {boolean} options.isCrit 是否暴击（默认false，暴击爆伤1.5倍）
     * @param {number} options.typeRate 系别倍率（属性克制，默认1，克制=2，被克制=0.5）
     * @param {number} options.damageBonus 额外伤害加成（比例，默认0，如0.2=20%加成）
     * @returns {number} 最终伤害值（取整）
     */
    calculateDamage(attackPet, skill, defensePet) {
        let damageBonus = 0,                 // 伤害加成
            level = attackPet.level,         // 等级
            power = skill.power,             // 技能威力
            attackAttri = attackPet.attri,   // 攻击者的属性
            defenseAttri = defensePet.attri  // 防御者的属性

        // 1. 确定攻击方的攻击值（D）和防御方的防御值（S）
        const attackValue = skill.attackType === 'physical' ? attackAttri.attackVal : attackAttri.specialAttack;
        const defenseValue = skill.attackType === 'physical' ? defenseAttri.defenseVal : defenseAttri.specialDefend;

        // 获取关系倍数
        // 系别倍率
        let typeRate = AttributesUtils.getDamageMultipliers('attack', attackPet.attriType, defensePet.attriType)

        // 倍数关系
        skill.dmgMultipliers = typeRate

        // 2. 随机数r（217~255，整数）
        const randomNum = Math.floor(Math.random() * (255 - 217 + 1)) + 217;

        // 3. 暴击倍率（默认1，暴击2倍，可自定义）
        const critRate = skill.isHit ? AttributesUtils.damageMultipliers.hit : 1;

        // 4. 核心伤害公式
        // 公式逻辑：(等级系数 * 随机数 * 技能威力 * 攻击值 * 暴击倍率 * 系别倍率 * 伤害加成) / (255 * 防御值)
        const baseDamage = (level * randomNum * power * attackValue) / (255 * defenseValue);
        const finalDamage = baseDamage * critRate * typeRate * (1 + damageBonus);

        // 返回整数伤害（向下取整或四舍五入，根据需求调整）
        return Math.round(finalDamage);
    }

    /**
    * 伤害模块
    */
    handleDmg(skill) {
        let game = this,
            // 当前被攻击的对象
            currentAttackYabi = game.currentAttackYabied,
            type = currentAttackYabi.type
        // dmgMultipliers = skill.dmgMultipliers

        game.currentAttackYabied = currentAttackYabi

        // let baseDmg = 200

        // if (skill.isHit) {
        //     baseDmg = baseDmg * AttributesUtils.damageMultipliers.hit
        // }

        // 伤害计算公式
        // baseDmg = baseDmg * dmgMultipliers

        // 伤害计算
        let dmg = game.calculateDamage(skill.triggerPet, skill, skill.triggerPet.currentAttackYabi)

        currentAttackYabi.currentLife -= dmg

        // 相对应背包的亚比血条也更新
        if (currentAttackYabi.type === 'pets') {
            _main.petPkg[currentAttackYabi.index].currentLife = currentAttackYabi.currentLife
        }

        skill.fightNumObj.value = dmg

        game.addFightNumAnim(type, skill.fightNumObj)
    }

    // /**
    //  * 伤害模块
    //  */
    // handleDmg(skill) {
    //     let game = this,
    //         // 当前被攻击的对象
    //         currentAttackYabi = game.currentAttackYabied,
    //         type = currentAttackYabi.type

    //     let baseDmg = 300

    //     // 暴击率为25%
    //     // 暴击率（范围 0~1，例如 0.1 表示10%）
    //     let random = Math.random()
    //     let hitRate = 1
    //     // 闪避率
    //     let missRate = 0.1
    //     // 先重置
    //     skill.isMiss = false
    //     let isMiss = random <= missRate
    //     let isHit = random <= hitRate
    //     let fightNumObj
    //     let dmgMultipliers
    //     // let isHit = true
    //     // 如果是闪避则做动画然后结束函数
    //     if (isMiss) {
    //         // game.fightNumObj[type].animQueue.type = 'miss'
    //         game.missAn.isDoSkillAn = true
    //         // 技能闪避
    //         skill.isMiss = true
    //         if (_main.isPlayerTurn) {
    //             game.missAn.x = 140
    //             game.missAn.y = 240
    //         } else {
    //             game.missAn.x = 710
    //             game.missAn.y = 370
    //         }
    //         // game.fightNumList.push(game.fightNumObj)
    //         return
    //     }

    //     // 设置倍数和currentAttackYabi
    //     if (_main.isPlayerTurn) {
    //         // 获取关系倍数
    //         dmgMultipliers = AttributesUtils.getDamageMultipliers('attack', _main.pets[0].attriType, _main.pets[0].currentAttackYabi.attriType)
    //         // currentAttackYabi = _main.pets[0].currentAttackYabi
    //     } else {
    //         // 获取关系倍数
    //         dmgMultipliers = AttributesUtils.getDamageMultipliers('attack', _main.boss[0].attriType, _main.boss[0].currentAttackYabi.attriType)
    //         // currentAttackYabi = _main.boss[0].currentAttackYabi
    //     }

    //     game.currentAttackYabied = currentAttackYabi

    //     if (isHit) {
    //         // 绘制伤害数字,需要根据位置判断
    //         fightNumObj = {
    //             type: 'hit',
    //             numSpacing: 28,
    //             // isDoNumAn: true,
    //             offsetY: 0,
    //             x: 0,
    //             y: 0
    //         }

    //         // TODO 系别伤害
    //         baseDmg = baseDmg * AttributesUtils.damageMultipliers.hit

    //         switch (currentAttackYabi.type) {
    //             case 'pets':
    //                 game.hitAn.x = -550
    //                 game.hitAn.y = -750
    //                 break;
    //             case 'boss':
    //                 game.hitAn.x = -1050
    //                 game.hitAn.y = -870
    //                 break
    //         }
    //     } else {
    //         // 绘制伤害数字,需要根据位置判断
    //         fightNumObj = {
    //             type: 'normal',
    //             numSpacing: 20,
    //             // isDoNumAn: true,
    //             offsetY: 0,
    //             x: 0,
    //             y: 0
    //         }
    //     }

    //     switch (currentAttackYabi.type) {
    //         case 'pets':
    //             fightNumObj.x = 728
    //             fightNumObj.y = 395
    //             break;
    //         case 'boss':
    //             fightNumObj.x = 250
    //             fightNumObj.y = 200
    //             break
    //     }

    //     // 调整暴击位置
    //     if (isHit) {
    //         switch (currentAttackYabi.type) {
    //             case 'boss':
    //                 // boss的数字位置
    //                 fightNumObj.x = 200
    //                 fightNumObj.y = 250
    //                 break;
    //         }
    //     }
    //     // 伤害计算公式
    //     baseDmg = baseDmg * dmgMultipliers

    //     currentAttackYabi.currentLife -= baseDmg

    //     // 相对应背包的亚比血条也更新
    //     if (currentAttackYabi.type === 'pets') {
    //         _main.petPkg[currentAttackYabi.index].currentLife = currentAttackYabi.currentLife
    //     }

    //     fightNumObj.value = baseDmg

    //     game.addFightNumAnim(type, fightNumObj)


    //     // alert(JSON.stringify(game.fightNumObj[type].animQueue))
    //     // game.fightNumObj[type] = fightNumObj
    //     // game.fightNumList.push(fightNumObj)
    // }

    // 统一处理异常
    /**
     * 异常类
     * 灼烧、睡眠、害怕等等
     *       _frames["睡眠"] = 1;
             _frames["中毒"] = 2;
            _frames["剧毒"] = 2;
            _frames["害怕"] = 3;
            _frames["恶梦"] = 4;
            _frames["诅咒"] = 4;
            _frames["麻痹"] = 5;
            _frames["混乱"] = 6;
            _frames["冰冻"] = 7;
            _frames["寄生种子"] = 8;
            _frames["烧伤"] = 9;
            _frames["魅惑"] = 10;
            _frames["束缚"] = 10;
            _frames["防护罩"] = 12;
            _frames["RED"] = 13;
            _frames["GREEN"] = 14;
            _frames["BLUE"] = 15;
            _frames["衰弱"] = 16;
            _frames["隐身"] = 17;
    * 
            _detailTipsArr["睡眠"] = "睡眠中不能行动，受到攻击会惊醒";
            _detailTipsArr["中毒"] = "每回合扣除1/8最大体力值";
            _detailTipsArr["剧毒"] = "每回合扣除的体力值效果加剧，持续6回合";
            _detailTipsArr["害怕"] = "当回合无法行动";
            _detailTipsArr["恶梦"] = "每回合扣除1/4最大体力值";
            _detailTipsArr["诅咒"] = "每回合扣除1/4最大体力值";
            _detailTipsArr["麻痹"] = "有一定机率无法行动";
            _detailTipsArr["混乱"] = "有一定机率攻击自身";
            _detailTipsArr["冰冻"] = "每回合扣除1/8最大体力值";
            _detailTipsArr["寄生种子"] = "每回合吸取对方最大体力值的1/10来回复自身，对木系无效";
            _detailTipsArr["烧伤"] = "每回合扣除1/8最大体力值";
            _detailTipsArr["魅惑"] = "";
            _detailTipsArr["束缚"] = "每回合扣除1/16最大体力值，并且不可更换宠物";
            _detailTipsArr["防护罩"] = "";
            _detailTipsArr["衰弱"] = "每回合扣除的体力值效果加剧，持续6回合";
    */
    // 正常逻辑的惊醒，不被攻击
    handleStatusEffect(statusMap, target, currentTurnCount, ctx) {
        let g = this
        // 睡眠会停止行动
        let debuff = ['sleepStatus']

        if (!Object.keys(statusMap).length) return;

        const needDeleteTypes = [];
        let hasActiveDebuff = false;

        // 遍历所有状态
        for (const v of Object.values(statusMap)) {
            // 判断是否过期
            if (v.overTurnCount < currentTurnCount) {
                needDeleteTypes.push(v.type);
                // 异常失效了
                // v.isInvalid = false

                switch (v.type) {
                    case 'sleepStatus':
                        let content = {
                            lineNum: 2,
                            data: [
                                { content: `[${target.name}] `, color: target.type === 'pets' ? '#00ff00' : '#FFA500' },
                                { content: `惊醒了 `, color: '#ffffff' }
                            ]
                        }

                        const allContentStr = content.data.map(item => item.content).join('');
                        const lineBreakCount = (allContentStr.match(/\n/g) || []).length;
                        content.lineNum = lineBreakCount + 1;

                        g.msgBox.msgContent.push(content);
                        g.msgBox.scrollToDown();
                        break
                    // this.content.data.push({ content: currentDebuff.isInvalid ? `惊醒了` : '无法行动', color: '#ffffff' })
                }
            } else {
                v.drawStatus(ctx, false);
                // 停止回合的异常
                if (new Set(debuff).has(v.type)) {
                    target.currentDebuff = v
                    hasActiveDebuff = true;
                }
            }
        }

        needDeleteTypes.forEach(type => delete statusMap[type]);
        target.currentIsAct = !hasActiveDebuff;
    }

    // 绘制异常
    drawStatus() {
        let g = this,
            ctx = g.context

        g.handleStatusEffect(_main.pet_status, _main.pets[0], _main.currentTurnCount, ctx);
        g.handleStatusEffect(_main.boss_status, _main.boss[0], _main.currentTurnCount, ctx);
    }

    // // 绘制异常
    // drawStatus() {
    //     let g = this,
    //         ctx = g.context

    //     // 并且设置是否动弹
    //     let debuff = ['sleepStatus']

    //     if (_main.pet_status.length !== 0) {

    //         for (let v of Object.values(_main.pet_status)) {
    //             let isDelete = false
    //             // 计算回合
    //             if (v.overTurnCount <= _main.currentTurnCount) {
    //                 // 异常时间到，剔除
    //                 delete _main.pet_status[v.type]
    //                 isDelete = true
    //             } else {
    //                 v.drawStatus(ctx, false)
    //             }

    //             // 如果状态是其中一个且没有被删除，那么就无法动弹
    //             if (new Set(debuff).has(v.type) && !isDelete) {
    //                 _main.pets[0].currentIsAct = false
    //             } else {
    //                 _main.pets[0].currentIsAct = true
    //             }
    //         }
    //     }
    //     if (_main.boss_status.length !== 0) {
    //         for (let v of Object.values(_main.boss_status)) {
    //             let isDelete = false
    //             // 计算回合
    //             if (v.overTurnCount <= _main.currentTurnCount) {
    //                 // 异常时间到，剔除
    //                 delete _main.boss_status[v.type]
    //             } else {
    //                 v.drawStatus(ctx, false)
    //             }

    //             // 如果状态是其中一个的话，那么就无法动弹
    //             if (new Set(debuff).has(v.type) && !isDelete) {
    //                 _main.boss[0].currentIsAct = false
    //             } else {
    //                 _main.boss[0].currentIsAct = true
    //             }
    //         }
    //     }
    // }

    /**
     * 绘制提示框
     * @param {*} title 标题内容
     * @param {*} content  正文
     * @param {*} x 位置 - x轴
     * @param {*} y 位置 - y轴
     */
    drawTipView() {
        let g = this,
            ctx = g.context

        // let skill = tipViewParams
        if (!g.tipViewParams) return

        // 如果游戏结束了
        if (g.isFightOver) return

        // let { isTipsViewOpen, type, name, description, x, y } = g.tipViewParams

        let { isOpen, title, content, x, y } = g.tipViewParams

        if (!isOpen) return
        // if (!isOpen) return
        // let titleType = type === 'attributes' ? '属性攻击' : '特殊攻击'
        // let title = `${name}(${titleType})`
        // let content = description

        // if (!isTipsViewOpen) return

        // 静态测试数据
        // let x = 20
        // let y = 20
        // let w = 200
        // let h = 50
        // 动态获取w和h
        // 一个14px的文字大小是

        // 2. 测量文字宽度（高度可通过字体大小估算，或用更精确的方法）
        const textMetricsTitle = ctx.measureText(title);
        const TitleW = textMetricsTitle.width

        // 2. 测量文字宽度（高度可通过字体大小估算，或用更精确的方法）
        const textMetricsContent = ctx.measureText(content);
        const contentW = textMetricsContent.width

        // 取最大
        const w = Math.max(TitleW, contentW)

        // 文本高度 = 上 ascent + 下 descent
        const h = textMetricsContent.fontBoundingBoxAscent + textMetricsContent.fontBoundingBoxDescent;
        const line = 2
        const padding = 8
        const space = 5     // 文本行间距
        const radius = 5; // 可根据需要调整圆角大小

        ctx.save()

        // 1. 绘制背景
        // ctx.fillStyle = '#185289'; // 蓝色背景
        ctx.fillStyle = 'rgba(24, 82, 137, 0.8)';

        // 开启新的路径
        ctx.beginPath();
        // 圆角半径（单个值表示四个角半径相同）
        ctx.roundRect(x, y, w + padding * 2, h * line + padding * 2 + space, radius);
        ctx.fill();

        // 绘制上方文字
        // ctx.font = '12px';
        ctx.fillStyle = '#ffffff';
        const textY = y + textMetricsTitle.fontBoundingBoxAscent;
        ctx.fillText(title, x + padding, textY + padding) // 文字居中于上方矩形

        // 绘制下方的文字（黄色）
        ctx.fillStyle = '#ffff00';
        ctx.fillText(content, x + padding, textY + h + padding + space) // 文字居中于下方矩形

        ctx.restore()
    }

    // drawFireDrgen() {
    //     let g = this,
    //         ctx = g.context,
    //         fireDrogenImages = g.fireDrogenImages,
    //         totalFrames = allImg.fireDrogen.len;  // 总帧数

    //     // 用速度参数控制帧索引
    //     let index = Math.floor(_main.fireDrogenIndex / 2);
    //     index = Math.max(1, Math.min(index, totalFrames)); // 强制限制在有效范围

    //     // 防止索引越界
    //     if (index === totalFrames) {
    //         _main.fireDrogenIndex = 1;  // 重置计数器
    //     }

    //     ctx.drawImage(fireDrogenImages[index], -250, -350);
    //     _main.fireDrogenIndex += 1;
    // }


    // 绘制场景
    drawBg() {
        let g = this,
            ctx = g.context
        // img = imageFromPath(allImg.bg)             // 创建背景图片对象
        // 绘制背景
        // console.log('allImg.bg',allImg.bg);
        ctx.drawImage(g.bg, -31, -95, 1400, 800)
    }

    // 绘制黑色遮罩
    // drawDarkMask() {
    //     let g = this
    //     let canvas = g.canvas
    //     if (g.isDrawDarkMask) {
    //         ctx.fillStyle = '#000';
    //         ctx.fillRect(0, 0, canvas.width, canvas.height);
    //     }
    // }

    // 绘制战斗界面
    drawFightBg() {
        let g = this,
            ctx = g.context
        // fight_img = imageFromPath(allImg.fight_bg)        // 创建战斗背景图片
        // 如果是战斗界面
        ctx.drawImage(g.fight_bg, 0, 0)
    }

    // 刷新按钮的状态
    flashButtonsStatus() {
        let g = this
        for (let item of Object.values(_main.buttons)) {
            item.changeStatus('up')
        }
        g.currentBtn.changeStatus('down')
    }

    // 监听生命状态
    // setLifeListener(pet, boss) {
    //     let g = this
    //     // 如果出场亚比阵亡并且游戏未结束
    //     if (pet.isDel && !g.isFightOver) {
    //         // 虽然阵亡但也设置按下
    //         // 1比1还原逻辑
    //         _main.buttons[3].buttonItem[_main.pets[0].index].currentStatus = 'down'
    //         // 打开换宠界面
    //         g.currentBtn = _main.buttons[3]
    //         // g.flashButtonsStatus()
    //     }
    // }

    // 发送一条信息
    sendMsgToPanel(self, lastPet, ctt) {
        let g = this,
            ctx = g.context

        let skillName, content
        // 亚比阵亡的话，g.currentSkill是undefined的
        if (g.currentSkill !== 'yabi' && !lastPet?.isDel) {
            // 不是换宠
            if (g.currentSkill.type === 'bossUsePP') {
                skillName = 'PP'
            } else {
                skillName = g.currentSkill.name
            }
            content = {
                lineNum: 2,
                data: [
                    { content: `[${self.name}] `, color: self.type === 'pets' ? '#00ff00' : '#FFA500' },
                    { content: `使用了 `, color: '#ffffff' },
                    { content: `${skillName}\n`, color: '#66FFFF' },
                    { content: `[${self.name}] `, color: self.type === 'pets' ? '#00ff00' : '#FFA500' },
                    { content: ctt, color: '#ffffff' }
                ]
            }
        } else {
            // 换宠
            content = {
                lineNum: 1,
                data: [
                    { content: `[${self.name}] `, color: self.type === 'pets' ? '#00ff00' : '#FFA500' },
                    { content: ctt, color: '#ffffff' }
                ]
            }
        }

        const allContentStr = content.data.map(item => item.content).join('');
        const lineBreakCount = (allContentStr.match(/\n/g) || []).length;
        content.lineNum = lineBreakCount + 1;

        const measureText = content.data.find(item => item.content)?.content;
        const mea = ctx.measureText(measureText);
        const h = mea.fontBoundingBoxAscent + mea.fontBoundingBoxDescent;
        g.msgBox.h = h;
        g.msgBox.lineHeight = content.lineNum * h * 1.25;
        g.msgBox.minScrollTop = -g.msgBox.lineHeight; // 顶部超界1行

        g.msgBox.msgContent.push(content);
        g.msgBox.scrollToDown();
    }

    /**
     * 填充消息面板（适配动画队列化后的结构）
     * @param {boolean} isMiss - 是否未命中
     * @param {boolean} isHit - 是否暴击
     * @param {string} targetKey - 动画目标Key（如boss、pet）
     * @param {string} fightNumType - 战斗数字类型（normal、addHp、hit等）
     * @param {number} [defaultValue=0] - 默认数值（当动画队列无数据时使用）
     */
    fillMsgPanel(isMiss, targetKey, fightNumType, defaultValue = 0) {
        const g = this;
        const ctx = g.context;
        const currentAttackYabi = g.currentAttackYabied;
        const actualFightNumType = fightNumType || currentAttackYabi?.type || '';

        if (g.currentSkill !== null) {
            if (g.currentSkill === 'yabi') return;

            // -------------------------- 1. 基础变量初始化（解耦全局状态） --------------------------
            const skillName = g.currentSkill.name;
            let type = g.currentSkill.type;
            const des = g.currentSkill.description;
            let name, attackName, relation, currentDebuff;
            let textType = ''; // 替代原textObj.type，区分pet/boss

            // 区分我方/敌方，抽离状态获取逻辑
            if (currentAttackYabi.type === 'boss') {
                const pet = _main.pets[0];
                currentDebuff = pet.currentDebuff;
                name = pet.name;
                attackName = pet.currentAttackYabi?.name || '';
                textType = 'pets';
                relation = AttributesUtils.getRelation('attack', pet.attriType, pet.currentAttackYabi?.attriType || '');
                // 睡眠状态判断
                !pet.currentIsAct && currentDebuff?.type === 'sleepStatus' && (type = 'sleepStatus');
            } else {
                const boss = _main.boss[0];
                currentDebuff = boss.currentDebuff;
                name = boss.name;
                attackName = boss.currentAttackYabi?.name || '';
                textType = 'boss';
                relation = AttributesUtils.getRelation('attack', boss.attriType, boss.currentAttackYabi?.attriType || '');
                // 睡眠状态判断
                !boss.currentIsAct && currentDebuff?.type === 'sleepStatus' && (type = 'sleepStatus');
            }

            // -------------------------- 2. 从动画队列中获取数值（核心适配） --------------------------
            /**
             * 获取动画队列中的目标数值
             * @param {string} key - targetKey
             * @param {string} type - 战斗数字类型
             * @returns {number} 数值
             */
            const getFightNumValue = (key, type) => {
                if (!g.fightNumObj[key]) return defaultValue;
                // 找到队列中对应类型且正在执行的动画实例
                const anim = g.fightNumObj[key].animQueue.find(
                    item => item.isDoNumAn && item.type === type
                );
                // 如果没有活跃的动画，取最新的已完成动画的数值，或返回默认值
                if (!anim) {
                    const lastAnim = g.fightNumObj[key].animQueue
                        .filter(item => item.type === type)
                        .pop();
                    return lastAnim?.value || defaultValue;
                }
                return anim.value;
            };
            // 获取当前战斗数值（伤害、加血、PP恢复）
            const fightValue = getFightNumValue(targetKey, actualFightNumType);

            // -------------------------- 3. 文本内容构建（优化结构，恢复加血/PP逻辑） --------------------------
            const content = {
                lineNum: 0,
                data: []
            };

            // 定义颜色常量，便于维护
            const colorMap = {
                pets: '#00ff00',
                boss: '#FFA500',
                skill: '#66FFFF',
                normal: '#ffffff',
                effect: '#FFFF01',
            };

            switch (type) {
                case 'attributes':
                    content.data = [
                        { content: `[${name}] `, color: colorMap[textType] },
                        { content: `使用了 `, color: colorMap.normal },
                        { content: `${skillName}\n`, color: colorMap.skill },
                        { content: `[${name}] `, color: colorMap[textType] },
                        { content: `${des}`, color: colorMap.normal }
                    ];
                    // 睡眠状态追加文本
                    if (textType === 'pets' && _main.pet_status?.['sleepStatus']) {
                        content.data.push(
                            { content: `\n[${name}] `, color: colorMap.pets },
                            { content: `睡着了 `, color: colorMap.normal }
                        );
                    } else if (textType === 'boss' && _main.boss_status?.['sleepStatus']) {
                        content.data.push(
                            { content: `\n[${name}] `, color: colorMap.boss },
                            { content: `睡着了 `, color: colorMap.normal }
                        );
                    }
                    break;

                case 'attack':
                    // 构建攻击结果文本（未命中/强效/中性/微弱）
                    const attackResult = isMiss
                        ? '攻击无效\n'
                        : relation === 'strong'
                            ? '攻击强效\n'
                            : relation === 'neutral'
                                ? '攻击有效\n'
                                : '攻击微弱\n';
                    // 构建伤害/躲避文本
                    const damageText = isMiss
                        ? `躲开了攻击`
                        : `损失了${fightValue}点体力`;

                    content.data = [
                        { content: `[${name}] `, color: colorMap[textType] },
                        { content: `使用了 `, color: colorMap.normal },
                        { content: `${skillName} `, color: colorMap.skill },
                        { content: attackResult, color: isMiss ? colorMap.normal : colorMap.effect },
                        { content: `[${attackName}] `, color: textType === 'pets' ? colorMap.boss : colorMap.pets },
                        { content: damageText, color: colorMap.normal }
                    ];
                    break;

                case 'sleepStatus':
                    content.data = [
                        { content: `[${name}] `, color: colorMap[textType] },
                        { content: `使用了 `, color: colorMap.normal },
                        { content: `${skillName}\n`, color: colorMap.skill },
                        { content: `[${name}] `, color: colorMap[textType] },
                        { content: '睡着了\n', color: colorMap.normal },
                        { content: `无法行动`, color: colorMap.normal }
                    ];
                    // 攻击打断睡眠
                    if (currentDebuff?.isInvalid) {
                        content.data.push(
                            { content: `\n\n[${name}] `, color: colorMap[textType] },
                            { content: `惊醒了 `, color: colorMap.normal }
                        );
                        // 清空异常状态（解耦：可抽离为独立方法）
                        this.clearDebuff(textType);
                    }
                    break;

                case 'addHp':
                    // 恢复加血逻辑，适配新的数值获取方式
                    const hpType = g.currentSkill.type >= 3 ? 'PP' : '体力';
                    content.data = [
                        { content: `[${name}] `, color: colorMap[textType] },
                        { content: `使用了 `, color: colorMap.normal },
                        { content: `${skillName}\n`, color: colorMap.skill },
                        { content: `[${name}] `, color: colorMap[textType] },
                        { content: `恢复了${fightValue}点${hpType}`, color: colorMap.normal }
                    ];
                    break;

                case ButtonItem.PP_TYPE:
                    // 恢复PP恢复逻辑
                    content.data = [
                        { content: `[${name}] `, color: colorMap[textType] },
                        { content: `使用了 `, color: colorMap.normal },
                        { content: `${skillName}\n`, color: colorMap.skill },
                        { content: `[${name}] `, color: colorMap[textType] },
                        { content: `恢复了${fightValue || g.currentSkill.val}点PP`, color: colorMap.normal }
                    ];
                    break;
            }

            // -------------------------- 4. 文本行高与尺寸计算（优化测量逻辑） --------------------------
            // 拼接文本并统计换行符
            const allContentStr = content.data.map(item => item.content).join('');
            const lineBreakCount = (allContentStr.match(/\n/g) || []).length;
            content.lineNum = lineBreakCount + 1;

            // 逐行测量文本高度（取最大行高作为基准）
            const lines = allContentStr.split('\n');
            let maxLineHeight = 0;
            let totalWidth = 0;
            lines.forEach(line => {
                if (line) {
                    const metrics = ctx.measureText(line);
                    const lineHeight = metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
                    maxLineHeight = Math.max(maxLineHeight, lineHeight);
                    totalWidth = Math.max(totalWidth, metrics.width);
                }
            });
            // 若没有文本，使用默认高度
            const baseHeight = maxLineHeight || (ctx.measureText('测试').fontBoundingBoxAscent + ctx.measureText('测试').fontBoundingBoxDescent);

            // 更新消息框尺寸
            g.msgBox.h = baseHeight;
            g.msgBox.lineHeight = content.lineNum * baseHeight * 1.25; // 1.25为行间距系数
            g.msgBox.minScrollTop = -g.msgBox.lineHeight;
            g.msgBox.maxWidth = Math.max(g.msgBox.maxWidth || 0, totalWidth + 20); // 加20像素内边距

            // -------------------------- 5. 追加消息并滚动到底部 --------------------------
            g.msgBox.msgContent.push(content);
            g.msgBox.scrollToDown();
        }
    }

    /**
     * 清空异常状态（抽离方法，解耦逻辑）
     * @param {string} type - pet/boss
     */
    clearDebuff(type) {
        if (type === 'pets') {
            _main.pet_status = [];
            _main.pets[0].currentIsAct = true;
            _main.pets[0].currentDebuff = null;
        } else if (type === 'boss') {
            _main.boss_status = [];
            _main.boss[0].currentIsAct = true;
            _main.boss[0].currentDebuff = null;
        }
    }

    // fillMsgPanel(isMiss, isHit) {
    //     let g = this,
    //         ctx = g.context,
    //         currentAttackYabi = g.currentAttackYabied,
    //         fightNumType = currentAttackYabi.type

    //     if (g.currentSkill !== null) {
    //         if (g.currentSkill === 'yabi') return;

    //         // 1. 基础变量初始化
    //         let skillName = g.currentSkill.name;
    //         let type = g.currentSkill.type;
    //         let des = g.currentSkill.description;
    //         let name, attackName, relation, isSleep = false;
    //         let textObj = { type: '', textFragments: [] };

    //         let currentDebuff
    //         // 2. 区分我方/敌方
    //         if (_main.isPlayerTurn) {
    //             let pet = _main.pets[0];
    //             currentDebuff = _main.pets[0].currentDebuff
    //             name = pet.name;
    //             attackName = pet.currentAttackYabi.name;
    //             textObj.type = 'pet';
    //             relation = AttributesUtils.getRelation('attack', pet.attriType, pet.currentAttackYabi.attriType);

    //             // 睡眠
    //             if (!_main.pets[0].currentIsAct && currentDebuff?.type === 'sleepStatus') {
    //                 type = 'sleepStatus';
    //                 // isSleep = true;
    //             }
    //         } else {
    //             let boss = _main.boss[0];
    //             currentDebuff = _main.boss[0].currentDebuff
    //             name = boss.name;
    //             attackName = boss.currentAttackYabi.name;
    //             textObj.type = 'boss';
    //             relation = AttributesUtils.getRelation('attack', boss.attriType, boss.currentAttackYabi.attriType);

    //             // 睡眠
    //             if (!_main.boss[0].currentIsAct && currentDebuff?.type === 'sleepStatus') {
    //                 type = 'sleepStatus';
    //                 // isSleep = true;
    //             }
    //         }

    //         let content = {
    //             lineNum: 0,
    //             data: []
    //         };

    //         switch (type) {
    //             case 'attributes':
    //                 content.data = [
    //                     { content: `[${name}] `, color: textObj.type === 'pet' ? '#00ff00' : '#FFA500' },
    //                     { content: `使用了 `, color: '#ffffff' },
    //                     { content: `${skillName}\n`, color: '#66FFFF' }, // \n 写在末尾，换行到下一行
    //                     { content: `[${name}] `, color: textObj.type === 'pet' ? '#00ff00' : '#FFA500' },
    //                     { content: `${des}`, color: '#ffffff' } // 无末尾换行，避免多余空行
    //                 ];

    //                 // 如果有异常则添加
    //                 if (textObj.type === 'pet') {
    //                     if (_main.pet_status?.['sleepStatus']) {
    //                         content.data.push(
    //                             { content: `\n[${name}] `, color: '#00ff00' },
    //                             { content: `睡着了 `, color: '#ffffff' }
    //                         )
    //                     }
    //                 } else {
    //                     if (_main.boss_status?.['sleepStatus']) {
    //                         content.data.push(
    //                             { content: `\n[${name}] `, color: '#FFA500' },
    //                             { content: `睡着了 `, color: '#ffffff' }
    //                         )
    //                     }
    //                 }
    //                 break;
    //             case 'attack':
    //                 content.data = [
    //                     { content: `[${name}] `, color: textObj.type === 'pet' ? '#00ff00' : '#FFA500' },
    //                     { content: `使用了 `, color: '#ffffff' },
    //                     { content: `${skillName} `, color: '#66FFFF' },
    //                     {
    //                         content: isMiss ? '攻击无效\n' :
    //                             relation === 'strong' ? '攻击强效\n' :
    //                                 relation === 'neutral' ? '攻击有效\n' : '攻击微弱\n',
    //                         color: isMiss ? '#ffffff' : '#FFFF01'
    //                     },
    //                     { content: `[${attackName}] `, color: textObj.type === 'pet' ? '#FFA500' : '#00ff00' },
    //                     { content: isMiss ? `躲开了攻击` : `损失了${g.fightNumObj[fightNumType].value}点体力`, color: '#ffffff' }
    //                 ];
    //                 break;
    //             case 'sleepStatus':
    //                 content.data = [
    //                     { content: `[${name}] `, color: textObj.type === 'pet' ? '#00ff00' : '#FFA500' },
    //                     { content: `使用了 `, color: '#ffffff' },
    //                     { content: `${skillName}\n`, color: '#66FFFF' },
    //                     { content: `[${name}] `, color: textObj.type === 'pet' ? '#00ff00' : '#FFA500' },
    //                     { content: '睡着了\n', color: '#ffffff' },
    //                     { content: `无法行动`, color: '#ffffff' }
    //                 ];
    //                 // 如果攻击打断
    //                 if (currentDebuff.isInvalid) {
    //                     content.data.push(
    //                         { content: `\n\n[${name}] `, color: textObj.type === 'pet' ? '#00ff00' : '#FFA500' },
    //                         { content: `惊醒了 `, color: '#ffffff' }
    //                     )

    //                     // 然后清空异常
    //                     if (textObj.type === 'pet') {
    //                         _main.pet_status = []
    //                         _main.pets[0].currentIsAct = true
    //                     } else {
    //                         _main.boss_status = []
    //                         _main.boss[0].currentIsAct = true
    //                     }

    //                 }
    //                 break;
    //             // case 'addHp':
    //             //     content.data = [
    //             //         { content: `[${name}] `, color: textObj.type === 'pet' ? '#00ff00' : '#FFA500' },
    //             //         { content: `使用了 `, color: '#ffffff' },
    //             //         { content: `${skillName}\n`, color: '#66FFFF' }, // \n 写在末尾
    //             //         { content: `[${name}] `, color: textObj.type === 'pet' ? '#00ff00' : '#FFA500' },
    //             //         { content: `恢复了${g.fightNumObj.value}点${g.currentSkill.type >= 3 ? 'PP' : '体力'}`, color: '#ffffff' }
    //             //     ]
    //             //     break
    //             // case ButtonItem.PP_TYPE: 
    //             //     content.data = [
    //             //         { content: `[${name}] `, color: textObj.type === 'pet' ? '#00ff00' : '#FFA500' },
    //             //         { content: `使用了 `, color: '#ffffff' },
    //             //         { content: `${skillName}\n`, color: '#66FFFF' }, 
    //             //         { content: `[${name}] `, color: textObj.type === 'pet' ? '#00ff00' : '#FFA500' },
    //             //         { content: `恢复了${g.currentSkill.val}点PP`, color: '#ffffff' }
    //             //     ]
    //             //     break
    //         }

    //         // if (isSleep) {
    //         //     if (currentDebuff.isInvalid) {
    //         //         content.data.push(
    //         //             { content: '\n', color: '#ffffff' }, // 单独的换行符，无空内容
    //         //             { content: `无法行动`, color: '#ffffff' }
    //         //         );
    //         //     } else {
    //         //         content.data.push(
    //         //             { content: '\n', color: '#ffffff' }, // 单独的换行符，无空内容
    //         //             { content: `惊醒了`, color: '#ffffff' }
    //         //         );
    //         //     }
    //         // }


    //         // 拼接所有文本，统计换行符数量 → 总行数 = 换行符数 + 1
    //         const allContentStr = content.data.map(item => item.content).join('');
    //         const lineBreakCount = (allContentStr.match(/\n/g) || []).length;
    //         content.lineNum = lineBreakCount + 1;

    //         const measureText = content.data.find(item => item.content)?.content;
    //         const mea = ctx.measureText(measureText);
    //         const h = mea.fontBoundingBoxAscent + mea.fontBoundingBoxDescent;
    //         g.msgBox.h = h;
    //         g.msgBox.lineHeight = content.lineNum * h * 1.25;
    //         g.msgBox.minScrollTop = -g.msgBox.lineHeight; // 顶部超界1行

    //         g.msgBox.msgContent.push(content);
    //         g.msgBox.scrollToDown();
    //     }
    // }

    // fillMsgPanel(isMiss, isHit) {
    //     let g = this,
    //         ctx = g.context

    //     // 根据当前技能和isPlayerTurn进行判断哪只亚比行动，并且填充消息框的内容
    //     if (g.currentSkill !== null) {
    //         // 换宠
    //         if (g.currentSkill === 'yabi') {
    //             return
    //         }

    //         // 当前技能的名字
    //         let skillName = g.currentSkill.name
    //         let type = g.currentSkill.type
    //         let des = g.currentSkill.description
    //         let name
    //         let attackName
    //         let relation
    //         let isSleep = false
    //         let textObj = {
    //             type: '',
    //             textFragments: [ /* { content: `[${name}] `, color: "#1E88E5" }*/]
    //         }
    //         if (_main.isPlayerTurn) {
    //             // 我方
    //             let pet = _main.pets[0]
    //             name = pet.name
    //             attackName = pet.currentAttackYabi.name
    //             textObj.type = 'pet'
    //             relation = AttributesUtils.getRelation('attack', pet.attriType, pet.currentAttackYabi.attriType)

    //             if (!_main.pets[0].currentIsAct) {
    //                 if (_main.pets[0].currentDebuff === 'sleepStatus') {
    //                     des = '睡着了'
    //                     type = 'attributes'
    //                     isSleep = true
    //                 }
    //             }
    //             // name.color = '#00ff00'
    //         } else {
    //             // vs对方
    //             let boss = _main.boss[0]
    //             name = boss.name
    //             attackName = boss.currentAttackYabi.name
    //             textObj.type = 'boss'
    //             relation = AttributesUtils.getRelation('attack', boss.attriType, boss.currentAttackYabi.attriType)
    //             // name.color = '#FFA500'
    //         }

    //         let content = {
    //             lineNum: 0,
    //             data: []
    //         }
    //         // 计算行数
    //         let lineNumber = 1
    //         // 填充的内容格式模板
    //         switch (type) {
    //             // 属性技能
    //             // ^代表开始 $代表结束
    //             case 'attributes':
    //                 // 绿色[名字] + 白色"使用了" "技能名称" 
    //                 content.data = [
    //                     {
    //                         content: `[${name}] `,
    //                         color: textObj.type === 'pet' ? '#00ff00' : '#FFA500'
    //                     },
    //                     {
    //                         content: `使用了 `,
    //                         color: '#ffffff'
    //                     },
    //                     {
    //                         content: `${skillName} `,
    //                         color: '#66FFFF'
    //                     },
    //                     {
    //                         content: `\n[${name}] `,
    //                         color: '#00ff00'
    //                     },
    //                     {
    //                         content: `${des}`,
    //                         color: '#ffffff'
    //                     },
    //                 ]
    //                 // lineNumber = 2
    //                 content.lineNum = 2
    //                 // 绿色[名字] + 白色"使用了" "技能名称" 
    //                 // content.text = `^[${name}] 使用了 ${skillName}\n[${name}] ${des}$`
    //                 break
    //             case 'attack':
    //                 content.data = [
    //                     {
    //                         content: `[${name}] `,
    //                         color: textObj.type === 'pet' ? '#00ff00' : '#FFA500'
    //                     },
    //                     {
    //                         content: `使用了 `,
    //                         color: '#ffffff'
    //                     },
    //                     {
    //                         content: `${skillName} `,
    //                         color: '#66FFFF'
    //                     },
    //                     {
    //                         content: isMiss ? '攻击无效' : relation === 'strong' ? '攻击强效' : relation === 'neutral' ? '攻击有效' : '攻击微弱',
    //                         color: isMiss ? '#ffffff' : '#FFFF01'
    //                     },
    //                     {
    //                         content: `\n[${attackName}] `,
    //                         color: textObj.type === 'pet' ? '#FFA500' : '#00ff00'
    //                     },
    //                     {
    //                         content: isMiss ? `躲开了攻击` : `损失了${g.fightNumObj.value}点体力`,
    //                         color: '#ffffff'
    //                     },
    //                 ]
    //                 // lineNumber = 2
    //                 content.lineNum = 2
    //                 // 绿色[名字] + 白色"使用了" "技能名称"  + 黄色颜色攻击有效
    //                 // content.text = `^[${name}] 使用了 ${skillName} 攻击有效\n[${name}] ${des}$`
    //                 break
    //         }

    //         if (isSleep) {
    //             content.data.push({
    //                 content: `\n无法行动`,
    //                 color: '#ffffff'
    //             },
    //                 {
    //                     content: `\n无法行动`,
    //                     color: '#ffffff'
    //                 })
    //             // lineNumber += 3
    //             content.lineNum += 2
    //         }

    //         // 如果是加血
    //         if (g.fightNumObj.type === 'addHp') {
    //             // alert(JSON.stringify())
    //             content.data = [
    //                 {
    //                     content: `[${name}] `,
    //                     color: textObj.type === 'pet' ? '#00ff00' : '#FFA500'
    //                 },
    //                 {
    //                     content: `使用了 `,
    //                     color: '#ffffff'
    //                 },
    //                 {
    //                     content: `${skillName} `,
    //                     color: '#66FFFF'
    //                 },
    //                 {
    //                     content: `\n[${name}] `,
    //                     color: textObj.type === 'pet' ? '#00ff00' : '#FFA500'
    //                 },
    //                 {
    //                     content: `恢复了${g.fightNumObj.value}点${g.currentSkill.type >= 3 ? 'PP' : '体力'}`,
    //                     color: '#ffffff'
    //                 },
    //             ]
    //             // lineNumber = 2
    //             content.lineNum += 2
    //         }

    //         let mea = ctx.measureText(content)
    //         let h = mea.fontBoundingBoxAscent + mea.fontBoundingBoxDescent
    //         g.msgBox.h = h
    //         g.msgBox.lineHeight = content.lineNum * h * 1.75

    //         g.msgBox.minScrollTop = -g.msgBox.lineHeight  // 顶部超界1行
    //         // g.msgContent.push(content)
    //         g.msgBox.msgContent.push(content)
    //         // 每次新增的时候就得scrollTop拉到最大
    //         g.msgBox.scrollToDown()
    //     }
    // }

    // 绘制按钮面板
    drawPanel() {
        let g = this,
            // panel = g.panel,
            ctx = g.context,
            btn = g.currentBtn,
            buttonItem,
            msgPanel = g.fightStatusPanel['msgPanel']

        // 判断出战动画是否做完
        if (!_main.isFightMovieDoIt) return

        if (!btn) {
            return;
        }

        // 绘制消息面板
        ctx.drawImage(msgPanel, 808.3, 533.15)

        // 绘制面板
        if (btn.type !== 'escape') {
            ctx.drawImage(btn.panel, 947, 167.58)
        } else {
            // 也要绘制战斗
            ctx.drawImage(_main.buttons[2].panel, 947, 167.58)
            g.drawSkillPanel()

            // 黑色遮罩
            ctx.fillStyle = `rgba(0, 0, 0, 0.55)`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.drawImage(btn.panel, 360, 180)
        }

        // 当切换其他面板的时候就重置一下出战亚比
        // 因为亚比面板切换holder的时候会更改出战亚比的属性
        // if (btn.type != 'yabi') {
        //     _main.buttons[3].buttonItem[_main.pets[0].index].switchHolderToDown()
        // }
        // let button_item_info,              // 信息
        //     grid_info
        // 频率由高到低
        switch (btn.type) {
            // 战斗
            case 'battle':
                // 绘制技能面板和系别
                g.drawSkillPanel()
                break;
            // 道具
            case 'capture':
            case 'props':
                let button_item_info = _main.button_item_info,              // 信息
                    grid_info = button_item_info.grid_info
                let index
                let y
                let total = button_item_info[btn.type].total
                let currentPage = button_item_info[btn.type].currentPage
                let pageSize = button_item_info[btn.type].pageSize

                if (btn.type === 'props') {
                    index = 0
                    y = grid_info.y

                    // 绘制当前页 / 总页数
                    drawCommonText(ctx, currentPage + "/" + total, 1042.45, 520.15, 14, 'normal')
                } else {
                    index = 1
                    y = 296.2

                    // 亚比的捕捉概率
                    let rate = _main.boss[0].catchRate
                    // 计算每一份的概率
                    let perRate = rate / 10
                    let currentLife = _main.boss[0].currentLife
                    let life = _main.boss[0].attri.life
                    let loseLife = life - currentLife
                    // 每10%就提升10%的成功率
                    let oneVal = loseLife / (_main.boss[0].attri.life / 10)
                    // let captureRam = oneVal * 0.09 + captureBaseRate
                    let captureRam = oneVal * perRate

                    let button = _main.buttons[index]
                    // 初始捕捉的概率
                    button.catchRate = captureRam

                    let catchRateContent
                    if (captureRam > 0.8) {
                        catchRateContent = "极其容易！"
                    } else if (captureRam > 0.2) {
                        catchRateContent = "普普通通"
                    } else if (captureRam < 0.2) {
                        catchRateContent = "太困难了！"
                    }
                    // 绘制捕捉预测
                    drawCommonText(ctx, catchRateContent, 1051.25, 238.95, 16, 'normal')
                    // 绘制捕捉能力
                    drawCommonText(ctx, "高手(32级)", 1047.25, 269, 16, 'normal', '#F4C279')

                    let len = 8
                    let per = life / len
                    let vsLifeIndex = Math.round(currentLife / per)
                    vsLifeIndex = Math.max(1, Math.min(len, vsLifeIndex));

                    // 绘制life
                    ctx.drawImage(button.vsLife[vsLifeIndex], 967.65, 278.7)
                    // 绘制life文字
                    drawCommonText(ctx, currentLife + '/' + life, 1015, 293, 13, 'normal', '#000')
                    // 绘制当前页 / 总页数
                    drawCommonText(ctx, currentPage, 1038.45, 525.15, 14, 'normal')
                    drawCommonText(ctx, total, 1061.45, 525.15, 14, 'normal')
                }
                buttonItem = _main.buttons[index].buttonItem

                // ctx.drawImage(btn.panel, 947, 167.58)
                // 绘制hp和pp
                // ctx.drawImage(propsImages[2], 990.25, 219)
                // ctx.drawImage(propsImages[0], 1060.25, 229)   // pp
                // ctx.drawImage(propsImages[4], 990.25, 290)
                // ctx.drawImage(propsImages[8], 1063.25, 290)


                // 绘制道具图片
                for (let i = 0; i < buttonItem.length; i++) {
                    ctx.drawImage(buttonItem[i].images[buttonItem[i].type], buttonItem[i].x, buttonItem[i].y)

                    // 初始化格子的位置
                    let position = {
                        x: i % 2 === 0 ? grid_info.x : grid_info.x + grid_info.w + grid_info.gap,               // 一共2列
                        y: y + Math.trunc(i / 2) * (grid_info.gap - 2.25 + grid_info.h)                       // 一共2行
                    }

                    // 数量
                    ctx.save()
                    ctx.font = `16px CustomSong`;
                    ctx.fillStyle = "#000";
                    let mea = ctx.measureText(buttonItem[i].num)
                    ctx.fillText(buttonItem[i].num, position.x + grid_info.w - mea.width - 3, position.y + grid_info.h - 3)
                    ctx.restore()
                }

                break;
            // 换宠
            case 'yabi':
                buttonItem = _main.buttons[3].buttonItem
                // 绘制换宠侧边栏
                g.drawYabiHolder(buttonItem)
                break;
            // 捕捉
            // case 'capture':
            // buttonItem = _main.buttons[1].buttonItem

            // button_item_info = _main.button_item_info,              // 信息
            //     grid_info = button_item_info.grid_info


            // for (let i = 0; i < buttonItem.length; i++) {
            //     ctx.drawImage(buttonItem[i].images[buttonItem[i].type], buttonItem[i].x, buttonItem[i].y)

            //     // 初始化格子的位置
            //     let position = {
            //         x: i % 2 === 0 ? grid_info.x : grid_info.x + grid_info.w + grid_info.gap,               // 一共2列
            //         y: grid_info.y + Math.trunc(i / 2) * (grid_info.gap - 2.25 + grid_info.h)                       // 一共2行
            //     }
            //     ctx.save()
            //     ctx.font = `16px CustomSong`;
            //     ctx.fillStyle = "#000";
            //     let mea = ctx.measureText(buttonItem[i].num)
            //     ctx.fillText(buttonItem[i].num, position.x + grid_info.w - mea.width - 3, position.y + grid_info.h - 3)
            //     ctx.restore()
            // }
            // break;
            // 逃跑
            case 'escape':
                buttonItem = btn.buttonItem
                let comfirmBtns = buttonItem.comfirmBtns
                // 绘制黑色遮罩 
                // g.isDrawDarkMask = true
                // 绘制按钮
                let cancelBtn = comfirmBtns['cancel']
                let certainBtn = comfirmBtns['certain']
                cancelBtn.x = 589
                cancelBtn.y = 421
                cancelBtn.draw(ctx)
                certainBtn.x = 455
                certainBtn.y = 421
                certainBtn.draw(ctx)
                break;
        }

        // let endY = 547.75
        // // 填充到消息面板上
        // for (let [index, item] of g.msgContent.entries()) {

        //     // "[名字] 技能描述"
        //     const msgContent = item.split('\n');

        //     let metrics = ctx.measureText(item)
        //     let h = metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent
        //     let lineHeight = h * 1.5

        //     let finalY = index === 14 ? endY : endY + lineHeight + h
        //     endY =  finalY
        //     ctx.fillText(msgContent[0], 844.4, finalY)
        //     msgContent && ctx.fillText(msgContent[1], 844.4, endY + h)

        // }

        // g.msgBox.updateScrollTop(g)
        g.msgBox.drawVisibleText(ctx)
    }

    // 绘制换宠侧边栏
    drawYabiHolder(buttonItem) {
        let g = this,
            ctx = g.context,
            h = allImg.buttons['yabi'].item.h

        for (let [i, item] of _main.petPkg.entries()) {
            buttonItem[i].x = 895
            buttonItem[i].y = i === 0 ? 200 + i * h : 200 + i * h + 12.7

            // if (item.isDel) {
            //     buttonItem[i].currentStatus = 'gray'
            // } else {
            //     if (item.isPlayable) {
            //         buttonItem[i].currentStatus = 'down'
            //     } else {
            //         buttonItem[i].currentStatus = 'up'
            //     }
            // }

            // 如果是出战亚比，则当前holder为down，还有绘制右边的
            if (item.isPlayable) {
                buttonItem[i].currentStatus = 'down'
                // 并且绘制右边的亚比信息

                // 绘制点击hodler亚比的信息
                buttonItem[i].drawPlayableAndSkillPanel(ctx)

                // 标识第几只亚比
                g.currentYabiClickedIndex = i

                // 如果亚比阵亡，那么出战按钮就变成灰色
                if (item.isDel) {
                    buttonItem[i].yabiBar.playableBtn.currentStatus = 'gray'
                }
            } else {
                // 如果不是出战亚比
                // 且如果阵亡则holder为gray，不阵亡为up
                // 亚比阵亡且不是出战亚比，就设置为灰色
                if (item.isDel) {
                    buttonItem[i].currentStatus = 'gray'

                } else {
                    buttonItem[i].currentStatus = 'up'
                }
            }
            // 方法1 更直观
            // if (!item.isDel) {
            //     if (item.isPlayable) {
            //         buttonItem[i].currentStatus = 'down'

            //         // 并且绘制右边的亚比信息
            //         // 绘制点击hodler亚比的信息
            //         buttonItem[i].drawPlayableAndSkillPanel(ctx)
            //     } else {
            //         buttonItem[i].currentStatus = 'up'
            //     }
            // } else {
            //     // 亚比阵亡且不是出战亚比，就设置为灰色
            //     if (!item.isPlayable) {
            //         buttonItem[i].currentStatus = 'gray'
            //     }
            // }

            //  方法2是因为setLifeListener冲突了，所以阵亡的亚比变不了灰色，一直被覆盖
            // if (!item.isDel) {
            //     if (item.isPlayable) {
            //         buttonItem[i].currentStatus = 'down'

            //         // 并且绘制右边的亚比信息
            //         // 绘制点击hodler亚比的信息
            //         buttonItem[i].drawPlayableAndSkillPanel(ctx)
            //     } else {
            //         buttonItem[i].currentStatus = 'up'
            //     }
            // } 

            buttonItem[i].draw(ctx)
        }

        // let btnItem = ButtonItem.new({
        //     btnType: 'yabi'
        // })
        // btnItem.draw(ctx)

    }

    // 绘制BOSS状态界面
    drawBossPanel2() {
        let g = this,
            ctx = g.context

        // ctx.drawImage(g.bossPanel[0], 130, 1.85)
        ctx.drawImage(g.bossPanel[0], 130, _main.boss[0].bossPanelY)
    }

    // 绘制BOSS生命
    drawBossPanel1() {
        let g = this,
            ctx = g.context
        // ctx.drawImage(g.bossPanel[1], 130, 1.85)
        ctx.drawImage(g.bossPanel[1], 130, _main.boss[0].bossPanelY)

    }

    // 绘制战斗状态
    drawFightStatus() {
        let g = this,
            cxt = g.context,
            fight_img = imageFromPath(allImg.fight_status)        // 创建战斗背景图片
        // 如果是战斗界面
        cxt.drawImage(fight_img, 0, 0)
    }

    // 绘制出场动画
    // 换宠代码
    drawPetShowAn() {
        let g = this,
            ctx = g.context,
            anShow = g.fightAn['show'],
            anSwitch = g.fightAn['switchPet']

        // 判断出战动画是否做完
        if (!_main.isFightMovieDoIt) return

        anShow.x = 465
        anShow.y = 72
        anSwitch.x = 485
        anSwitch.y = 125
        let config = {
            isDefault: false,
            framesCount: 14,
        }
        // 如果没有做出场动画就做
        if (!_main.isShowAnDoIt) {
            anShow.isDoSkillAn = true
            anShow.anMidCallback = () => {
                // 已经做了亚比进场动画
                _main.isShowAnDoIt = true
                // 第一次出场动画已经做了
                _main.isFightBeginShowDoIt = true
            }

            anShow.draw(ctx, true, config)
        }

        if (!_main.isSwitchPetAnDoIt) {

            // 换宠的话清除所有异常
            // 清空异常状态
            g.clearDebuff(_main.pets[0].type);
            // _main.pet_status = []
            config.framesCount = 5

            anSwitch.anMidCallback = () => {
                // 缩小亚比结束
                _main.isSwitchPetOver = true
            }

            anSwitch.animationCallback = () => {
                anShow.imgIdx = 11

                // 记录上一个出场亚比
                // 如果出场亚比阵亡，则要选技能
                let lastPet = _main.pets[0]

                // 属性回到初始值
                _main.petPkg[_main.pets[0].index].attri = lastPet.originalAttri

                // 技能已经选好，允许对方开始行动
                _main.pets[0] = _main.petPkg[g.currentYabiClickedIndex]
                _main.boss[0].currentAttackYabi = _main.pets[0]
                _main.pets[0].currentAttackYabi = _main.boss[0]
                // 更换技能面板
                _main.skill_panels = _main.petPkg[g.currentYabiClickedIndex].skill

                // 修改当前上场亚比的id
                // 为Animation动画对象做准备
                _main.currentPetsIndex = _main.pets[0].index

                // 3.按钮回到战斗面板
                g.currentBtn = _main.buttons[2]
                g.currentBtn.changeStatus('down')
                // 换宠按钮弹起
                _main.buttons[3].changeStatus('up')

                // 没有阵亡才换宠成功，如果阵亡被换宠是不算的
                if (!lastPet.isDel) {
                    _main.pets[0].currentSkill = 'yabi'
                    g.currentSkill = 'yabi'
                } else {
                    g.isPauseFightCountDown = false
                    _main.fightDownCount = 0
                }

                let content = `上场了`
                // 向消息框发送一条消息
                g.sendMsgToPanel(_main.pets[0], lastPet, content)

                // 再判断谁出招
                g.refreshPlayerTurn()

                // 已经做了亚比退场动画
                _main.isSwitchPetAnDoIt = true
                _main.isShowAnDoIt = false

            }

            anSwitch.isDoSkillAn = true


            anSwitch.draw(ctx, true, config)
        }
    }

    // 绘制pets，自己的宠物
    drawPets() {
        let g = this,
            cxt = g.context,
            // img = imageFromPath(allImg.boss.shenwuyue.run.path),
            pets = window._main.pets                  // 宠物对象
        // 绘制神武月
        // cxt.drawImage(img, 293, 66)

        // 判断出战动画是否做完
        if (!_main.isFightMovieDoIt) return

        for (let pet of pets) {
            // 如果是换宠完毕才画
            if (!pet.isDel && _main.isShowAnDoIt) {
                pet.draw(cxt)
            }
        }
    }

    // 绘制Boss的fight动画
    drawBossFightMovie() {
        let g = this,
            ctx = g.context,
            boss = window._main.boss[0]

        // 判断当前boss是否有出战动画
        if (!boss.isHasFightMovie) return

        // boss.drawFightMovie(ctx,'ApexIce')
        boss.drawFightMovie(ctx)
        // boss.drawFightMovie(ctx,'Opening')
        // boss.drawFightMovie(ctx,'Powerful')
        // boss.drawFightMovie(ctx,'Stronger')
    }

    // 绘制BOSS，对面
    drawBoss() {
        let g = this,
            cxt = g.context,
            boss = window._main.boss                  // BOSS对象

        // 判断出战动画是否做完
        if (!_main.isFightMovieDoIt) return

        // 绘制冰拳艾斯
        for (let b of boss) {
            if (!b.isDel) {
                b.draw(cxt)
            }
        }
    }

    // 绘制血条
    drawLife() {
        let g = this,
            ctx = g.context

        // 判断出战动画是否做完
        if (!_main.isFightMovieDoIt) return
        // 得出场动画做完
        if (!_main.isFightBeginShowDoIt) return
        // g.pet_life_count += 1
        // g.pet_life_count === 100 ? g.pet_life_count = 1 : g.pet_life_count = g.pet_life_count
        // ctx.drawImage(g.pet_life_img[g.pet_life_count],554.8,6.05)


        // 需要动态判断血条值与血条动画帧的关系
        // 以当前值：_main.pets[0].currentLife
        // 总血量： _main.pets[0].attri.life
        // 算比例

        // 向下取整，如果向上的话，只剩1滴血的时候会出bug
        // let index = Math.floor((_main.pets[0].attri.life - _main.pets[0].currentLife) / (_main.pets[0].attri.life / 100))
        let index
        if (_main.pets[0].attri.life === _main.pets[0].currentLife) {
            index = 0
        } else {
            index = Math.round((_main.pets[0].attri.life - _main.pets[0].currentLife) / (_main.pets[0].attri.life / 100))
        }
        index = Math.max(1, Math.min(100, index));

        // 计算当前血量百分比（0%~100%）
        // 处理maxLife为0的特殊情况，避免除以零
        // const healthPercentage = _main.pets[0].attri.life === 0
        //     ? 100 // 当最大生命值为0时，默认显示满血状态
        //     : Math.max(0, Math.min(100, (_main.pets[0].currentLife / _main.pets[0].attri.life) * 100));

        // // 反转百分比（100% → 0帧，0% → 100帧）
        // // 使用Math.round()确保结果是整数帧索引
        // let index = Math.round(100 - healthPercentage);

        // // 确保帧索引在有效范围内（0~100）
        // index = Math.max(1, Math.min(100, index));
        // 因为没有0            900 / 1000，这里就该显示第10张
        ctx.drawImage(g.pet_life_img[index], 553.8, 6.05)

        ctx.save()
        // drawGlowingText(ctx, 657.8, 23, text, {
        //     text: text,
        //     fontSize: 16,
        //     glowColor: '#000000', // 保持原颜色
        //     glowStrength: 11,      // 保持发光范围
        //     textColor: '#ffffff',
        //     fontWeight: '100', // 新增：设置字体粗细为轻量
        //     strokeLayers: 5,
        //     bili: 0.402,
        //     globalAlpha: 0.402,
        // })
        let text = `${_main.pets[0].currentLife}/${_main.pets[0].attri.life}`
        draw3DText(ctx, 695, 17, text)
        // ctx.font = 'lighter 16px CustomSong'
        // ctx.fillStyle = '#ffffff'
        // 绘制血量文字
        // ctx.fillText(text,667.8,22)
        ctx.restore()
    }

    // 绘制BOSS生命
    drawBossLife() {
        let g = this,
            ctx = g.context

        // 判断出战动画是否做完
        if (!_main.isFightMovieDoIt) return

        let index
        if (_main.boss[0].attri.life === _main.boss[0].currentLife) {
            index = 0
        } else {
            index = Math.round((_main.boss[0].attri.life - _main.boss[0].currentLife) / (_main.boss[0].attri.life / 100))
        }
        index = Math.max(1, Math.min(100, index));

        // ctx.drawImage(g.bossLifeAn.images[index], 161, 25)
        ctx.drawImage(g.bossLifeAn.images[index], 161, _main.boss[0].bossPanelY + 23.15)
    }


    /**
     * 等级、名字、头像图片
     */
    drawPetOtherInfo() {
        let g = this,
            ctx = g.context

        // 判断出战动画是否做完
        if (!_main.isFightMovieDoIt) return
        // 得第一次出场动画做完
        if (!_main.isFightBeginShowDoIt) return

        // 名字
        ctx.save()
        // draw3DText(g.context, 734.2, 40, _main.pets[0].name, {
        //     fontWeight: 'lighter',
        //     fontSize: '12',
        //     fillStyle1: '#003366', // 阴影色：黑色
        //     fillStyle2: '#003366', // 主文字色：白色
        //     strokeStyle: '#003366', // 淡白描边
        //     lineWidth: 1
        // })
        let text = _main.pets[0].name
        // 先绘制深色描边（多层叠加增强立体效果）
        ctx.font = `12px CustomSong`;
        ctx.fillStyle = "#003366";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // 多方向偏移形成立体效果
        // ctx.fillText(text, x + 1, y + 1);

        // 再绘制主色文字（白色带描边）
        // ctx.fillStyle = config.fillStyle2;
        ctx.fillText(text, 735.2, 39.5);

        ctx.fillStyle = "#fff";
        // 等级
        ctx.font = `100 14px CustomSong`;
        // ctx.fillText(_main.pets[0].level, 822.2, 56.5)

        // 设置字间距（可根据需要调整，单位：px）
        const letterSpacing = 1.25;

        // 起始绘制位置（x 坐标需要根据字间距重新计算，避免整体偏移）
        let x = 814.2;
        const y = 57.6;

        // 绘制等级
        // 逐个绘制字符，添加字间距
        for (let i = 0; i < String(_main.pets[0].level).length; i++) {
            const char = String(_main.pets[0].level)[i];
            // 绘制当前字符
            ctx.fillText(char, x, y);
            // 计算当前字符宽度，加上字间距，更新下一个字符的 x 坐标
            x += ctx.measureText(char).width + letterSpacing;
        }
        ctx.restore()

        // 绘制头像
        _main.pets[0].drawAvatar(ctx)
    }

    /**
     * 
     * @returns 绘制可捕捉的动画
     */
    drawCatchableAn() {
        let g = this,
            an = g.fightAn['catchableAn'],
            ctx = g.context,
            self = _main.boss[0]

        an.x = 196
        // 防止被覆盖，原本这个动画是在boss面板的上面，如果没空间那就放下面
        if (self.bossPanelY <= 46) {
            an.y = self.bossPanelY + 46
        } else {
            an.y = self.bossPanelY - 46
        }
        if (!self.isCatcheding && self.currentLife < self.attri.life * 0.2) {
            an.isDoSkillAn = true
        } else {
            an.isDoSkillAn = false
        }
        an.draw(ctx)
    }

    // 绘制boss的等级，名字，血条
    drawBossInfo() {
        let g = this,
            ctx = g.context

        // 判断出战动画是否做完
        if (!_main.isFightMovieDoIt) return

        // 名字
        ctx.save()
        let text = _main.boss[0].name
        // 先绘制深色描边（多层叠加增强立体效果）
        ctx.font = `14px CustomSong`;
        ctx.fillStyle = "#003366";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // ctx.fillText(text, 210, 16);
        ctx.fillText(text, 210, _main.boss[0].bossPanelY + 14.15);

        ctx.fillStyle = "#fff";
        // 等级
        ctx.font = `100 18px CustomSong`;

        // 设置字间距（可根据需要调整，单位：px）
        const letterSpacing = 0.1;

        // 起始绘制位置（x 坐标需要根据字间距重新计算，避免整体偏移）
        let x = 143;
        // let y = 33;
        let y = _main.boss[0].bossPanelY + 31.15;

        // 逐个绘制字符，添加字间距
        for (let i = 0; i < String(_main.boss[0].level).length; i++) {
            const char = String(_main.boss[0].level)[i];
            ctx.fillText(char, x, y);
            x += ctx.measureText(char).width + letterSpacing;
        }
        ctx.restore()
    }

    // 绘制按钮
    drawButtons() {
        let g = this,
            cxt = g.context,
            buttons = window._main.buttons              // 按钮对象

        for (let b of buttons) {
            // 如果不是自己回合则统一置灰
            if (_main.pets[0].currentSkill || !_main.isFightMovieDoIt) {
                b.changeStatus('gray');
            }
            // if(_main.isFightMovieDoIt && !_main.pets[0].currentSkill){
            //     g.refreshFightPanel()
            // }
            b.draw(cxt)
        }
    }

    // 绘制技能面板，本质就是调用scene的技能对象中的draw方法
    drawSkillPanel() {
        // canvas对象在game里面，所以画布只能在这里获取
        let g = this,
            cxt = g.context,
            skill_panels = window._main.skill_panels

        for (let i = 0; i < skill_panels.length; i++) {
            console.log('skill_panels[i]', skill_panels[i]);
            skill_panels[i].draw(cxt)
        }

        // 绘制系别面板
        g.drawAttriRR()
    }

    // 绘制技能动画
    drawSkillAn() {
        let g = this
        // _main.pets[0].currentSkill && _main.pets[0].currentSkill.drawSkillAn(g)

        // isDoSkillAn控制释放时机
        // _main.pets[0].currentSkill && _main.pets[0].currentSkill.isDoSkillAn && _main.pets[0].currentSkill.drawSkillAn(g)

        g.currentSkill && g.currentSkill.isDoSkillAn && g.currentSkill.drawSkillAn(g)

        // 当前技能对象
        // if(g.currentSkill) {
        //    alert( g.currentSkill.isDoSkillAn)
        // }
    }

    /**
     * 绘制系别克制面板
     */
    drawAttriRR() {
        let g = this,
            ctx = g.context,
            attribute_panel_RR = _main.attribute_panel_RR

        // ctx.fillText(relation,85,65)
        AttributesUtils.drawRelationText(ctx, 1036, 516.7)
        AttributesUtils.draw(ctx, _main.pets[0].attriType, 1084.65, 497.35)
        AttributesUtils.draw(ctx, _main.boss[0].attriType, 985.05, 496.25)
    }


    // 绘回合倒计时
    // drawFightCountDown() {
    //     let g = this,
    //         cxt = g.context,
    //         len = 306

    //     // 这里不应该用for循环，这样动画太快了
    //     // 累加器
    //     _main.fightDownCount += 1
    //     // 设置动画运行速度
    //     // 相当于把动画的帧更新频率降低到了原来的 1/5
    //     // 表示每累计 5 个计数单位，图片索引才会 + 1
    //     _main.imgIdx = Math.floor(_main.fightDownCount / 2)
    //     // 先一直循环
    //     // _main.imgIdx === len ? _main.fightDownCount = 1 : _main.fightDownCount = _main.fightDownCount
    //     _main.imgIdx = (_main.imgIdx % len) + 1;
    //     let image_url_obj = imageFromPath(allImg.fight_count_down.replace(/\*/, _main.imgIdx))
    //     // cxt.beginPath()
    //     cxt.drawImage(image_url_obj, 500, 500)
    //     // cxt.closePath()
    //     // cxt.save()
    // }

    /**
     * 绘制倒计时
     */
    // 绘制时直接使用缓存的图片
    drawFightCountDown() {
        let g = this,
            cxt = g.context,
            len = 306,
            pets = window._main.pets[0]

        // 1. 判断BOSS的出战动画是否做完，包含途中的动画
        if (_main.boss[0].currentFightMovieStatus) return
        // 得出场动画做完
        if (!_main.isShowAnDoIt) return

        // 是否暂停
        if (g.isPauseFightCountDown === true) {
            // 重置倒计时
            _main.fightDownCount = 0
            return
        }

        _main.fightDownCount += 1;
        // 计算当前图片索引（注意边界处理）
        let rawIdx = Math.floor(_main.fightDownCount / 2);

        // 测试停止倒计时
        // if (rawIdx === 306) {
        //     // 自动选择技能
        //     pets.autoAttack()
        //     // 重置计数器
        //     _main.fightDownCount = 0
        //     return
        // }

        // 若十秒过后还没选到技能，则自动选择技能
        if (rawIdx === len) {
            // 自动选择技能
            g.isPauseFightCountDown = true
            if (_main.pets[0].isDel) {
                // 如果首宠死了，就得做完换宠动画再
                pets.autoAttack(g)
            } else {
                // 如果首宠没死那么就赋值
                g.currentSkill = pets.autoAttack(g)
            }
            _main.fightDownCount = 0
            return
        }
        // _main.imgIdx = (rawIdx % len) + 1; // 确保在1-306范围内,重复循环则这条

        // 使用预加载的图片，避免重复加载
        // let img = g.fightCountDownImages[_main.imgIdx];
        let img = g.fightCountDownImages[rawIdx];
        if (img && !g.isPauseFightCountDown) { // 确保图片已加载
            cxt.drawImage(img, 480, 150);
        }
    }

    // 根据伤害值绘制数字
    // 递归
    // drawNumbers(type, value, x) {
    //     let g = this

    //     // 等待时机
    //     if (!g.isDoNumAn) return

    //     let ctx = g.context,
    //         img = g.numbersImages[type],
    //         currentNum = value % 10,
    //         numSpacing = 28             // 数字之间的间距

    //     let nextValue = Math.floor(value / 10)  // 必须去除小数
    //     // 比如10
    //     if (nextValue === 0) {
    //         return
    //     }
    //     ctx.drawImage(img[currentNum], x, 200)
    //     g.drawNumbers(type, nextValue, x - numSpacing)
    // }

    // 从高到低
    // drawNumbers(type, value, x) {
    //     const g = this;

    //     // 检查是否允许执行绘制动画
    //     if (!g.isDoNumAn) return;

    //     const ctx = g.context;
    //     const img = g.numbersImages[type];
    //     const numSpacing = 28; // 数字之间的间距（向右偏移）

    //     // 处理数字为0的特殊情况
    //     if (value === 0) {
    //         ctx.drawImage(img[0], x, 200);
    //         return;
    //     }

    //     // 计算最高位的除数（例如123的最高位除数是100）
    //     let divisor = 1;
    //     while (Math.floor(value / (divisor * 10)) > 0) {
    //         divisor *= 10;
    //     }

    //     // 递归绘制数字的核心逻辑
    //     const drawRecursive = (val, currentX, currentDivisor) => {
    //         // 递归终止条件：除数小于1时表示所有位已处理完
    //         if (currentDivisor < 1) return;

    //         // 获取当前位的数字（最高位开始）
    //         const currentNum = Math.floor(val / currentDivisor);
    //         // 绘制当前位数字
    //         ctx.drawImage(img[currentNum], currentX, 200);

    //         // 计算剩余数字（去除已绘制的最高位）
    //         const remainingVal = val % currentDivisor;
    //         // 下一位的除数（缩小10倍）
    //         const nextDivisor = currentDivisor / 10;
    //         // 下一位的x坐标（向右移动一个数字间距）
    //         const nextX = currentX + numSpacing;

    //         // 递归处理下一位
    //         drawRecursive(remainingVal, nextX, nextDivisor);
    //     };

    //     // 从最高位开始递归绘制
    //     drawRecursive(value, x, divisor);
    // }

    // drawNumbers() {
    //     const g = this;

    //     let { type, value, isDoNumAn, numSpacing, offsetY, x, y } = g.fightNumObj
    //     // 检查是否允许执行绘制动画
    //     if (!isDoNumAn) return;

    //     const ctx = g.context;
    //     const img = g.numbersImages[type];
    //     // const numSpacing = 28; // 数字之间的间距（向右偏移）

    //     // 处理负数，先转为正数处理
    //     const isNegative = value < 0;
    //     const num = isNegative ? - value : value;

    //     // 将数字转为字符串，便于逐个获取数字
    //     const numStr = num.toString();

    //     // 先绘制符号
    //     ctx.drawImage(img[10], x - 5, y + offsetY)

    //     for (let i = 0; i < numStr.length; i++) {
    //         x += numSpacing
    //         ctx.drawImage(img[parseInt(numStr[i], 10)], x, y)
    //     }
    // }


    // 绘制暴击动画
    drawHitAn() {
        const g = this,
            ctx = g.context

        g.hitAn.draw(ctx)
    }

    // 绘制miss动画
    drawMissAn() {
        let g = this,
            ctx = g.context

        g.missAn.draw(ctx)
    }

    addFightNumAnim(targetKey, animData) {
        const g = this;
        if (!g.fightNumObj[targetKey]) {
            g.fightNumObj[targetKey] = {
                animQueue: [],
            };
        }
        // 生成唯一动画ID（可以用时间戳+随机数）
        const animId = `anim_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
        // 添加新的动画实例到队列
        g.fightNumObj[targetKey].animQueue.push({
            isDoNumAn: false,
            animState: 'growing1',
            phaseProgress: 0,
            pauseStartTime: 0,
            yOffset: 0,
            isAnimComplete: false,
            scale: 0.5,
            timestamps: {},
            animId,
            ...animData // 传入的动画数据：type, value, numSpacing, offsetY, x, y, cb等
        });
    }

    // 解决冲突 - 绘制BOSS的
    // 比如异常、连续治疗
    drawNumbers(targetKey) {
        const g = this;
        // 初始化：如果targetKey下没有动画队列，创建空队列
        if (!g.fightNumObj[targetKey]) {
            g.fightNumObj[targetKey] = {
                animQueue: [], // 存储多个并行的动画实例
            };
        }
        const targetData = g.fightNumObj[targetKey];

        // 过滤出需要执行的动画实例（isDoNumAn为true的）
        const activeAnims = targetData.animQueue.filter(anim => anim.isDoNumAn && anim.type && anim.type !== 'attributes' && anim.type !== 'miss');

        if (activeAnims.length === 0) return;

        if (activeAnims.length !== 1) {
            // alert(activeAnims.length)
        }

        // 遍历每个活跃的动画实例执行
        activeAnims.forEach(anim => {
            let {
                type, value, isDoNumAn, numSpacing, offsetY, x, y,
                animState = 'growing1',
                phaseProgress = 0,
                pauseStartTime = 0,
                yOffset = 0,
                isAnimComplete = false,
                scale = 0.5,
                cb = null,
                timestamps = {},
                animId // 唯一标识每个动画
            } = anim;

            function getTypeFun() {
                const ctx = g.context;
                const numStr = value.toString();
                return {
                    addHp: () => {
                        // -------------------------- 各阶段配置（整合你的时长和位移参数） --------------------------
                        // 时长参数（用户指定）
                        const GROW1_DURATION = 50;     // 第一生长阶段时长：50ms
                        const GROW2_DURATION = 50;     // 第二生长阶段时长：50ms
                        const PAUSE_DURATION = 300;    // 暂停阶段时长：300ms
                        const SHRINK1_DURATION = 50;  // 第一收缩阶段时长：100ms
                        const SHRINK2_DURATION = 50;  // 第二收缩阶段时长：100ms
                        const SHRINK3_DURATION = 100;  // 第三收缩阶段时长：100ms

                        // 位移参数（用户指定的阶段移动距离）
                        const GROW1_MOVE = 37.9;       // growing1→growing2 移动距离
                        const GROW2_MOVE = 34.05;      // growing2→pause 移动距离
                        const SHRINK1_MOVE = 22.1;     // pause→shrinking1 移动距离
                        const SHRINK2_MOVE = 7.45;     // shrinking1→shrinking2 移动距离
                        const SHRINK3_MOVE = 3.55;     // shrinking2→shrinking3 移动距离

                        // 计算各阶段终点位置（用于进度计算）
                        const GROW1_END = GROW1_MOVE;
                        const GROW2_END = GROW1_END + GROW2_MOVE;
                        const PAUSE_POS = GROW2_END;
                        const SHRINK1_END = PAUSE_POS + SHRINK1_MOVE;
                        const SHRINK2_END = SHRINK1_END + SHRINK2_MOVE;

                        const now = Date.now();

                        // -------------------------- 阶段逻辑处理（使用指定时长和位移） --------------------------
                        if (animState === 'growing1') {
                            // 使用实例自身的时间戳，不再用g的全局属性
                            if (!timestamps.grow1) timestamps.grow1 = now;
                            phaseProgress = Math.min(1, (now - timestamps.grow1) / GROW1_DURATION);
                            yOffset = phaseProgress * GROW1_END; // 从0移动到37.9

                            if (phaseProgress >= 1) {
                                animState = 'growing2';
                                phaseProgress = 0;
                                timestamps.grow1 = null; // 重置当前阶段时间戳
                            }
                        } else if (animState === 'growing2') {
                            if (!timestamps.grow2) timestamps.grow2 = now;
                            phaseProgress = Math.min(1, (now - timestamps.grow2) / GROW2_DURATION);
                            yOffset = GROW1_END + (phaseProgress * GROW2_MOVE); // 从37.9移动到71.95

                            if (phaseProgress >= 1) {
                                animState = 'pause';
                                pauseStartTime = now;
                                phaseProgress = 0;
                                timestamps.grow2 = null;
                            }
                        } else if (animState === 'pause') {
                            yOffset = PAUSE_POS; // 固定在71.95位置
                            if (now - pauseStartTime >= PAUSE_DURATION) {
                                animState = 'shrinking1';
                            }
                        } else if (animState === 'shrinking1') {
                            if (!timestamps.shrink1) timestamps.shrink1 = now;
                            phaseProgress = Math.min(1, (now - timestamps.shrink1) / SHRINK1_DURATION);
                            yOffset = PAUSE_POS + (phaseProgress * SHRINK1_MOVE); // 从71.95移动到94.05

                            if (phaseProgress >= 1) {
                                animState = 'shrinking2';
                                phaseProgress = 0;
                                timestamps.shrink1 = null;
                            }
                        } else if (animState === 'shrinking2') {
                            if (!timestamps.shrink2) timestamps.shrink2 = now;
                            phaseProgress = Math.min(1, (now - timestamps.shrink2) / SHRINK2_DURATION);
                            yOffset = SHRINK1_END + (phaseProgress * SHRINK2_MOVE); // 从94.05移动到101.5

                            if (phaseProgress >= 1) {
                                animState = 'shrinking3';
                                phaseProgress = 0;
                                timestamps.shrink2 = null;
                            }
                        } else if (animState === 'shrinking3') {
                            if (!timestamps.shrink3) timestamps.shrink3 = now;
                            phaseProgress = Math.min(1, (now - timestamps.shrink3) / SHRINK3_DURATION);
                            yOffset = SHRINK2_END + (phaseProgress * SHRINK3_MOVE); // 从101.5移动到105.05

                            if (phaseProgress >= 1) {
                                isAnimComplete = true;
                                timestamps.shrink3 = null;
                            }
                        }

                        // -------------------------- 缩放逻辑（保持平滑过渡） --------------------------
                        if (animState === 'growing1') {
                            scale = 0.5 + phaseProgress * 0.25; // 0.5 → 0.75（50ms内完成）
                            scale = Math.min(scale, 0.75);
                        } else if (animState === 'growing2') {
                            scale = 0.75 + phaseProgress * 0.25; // 0.75 → 1.0（50ms内完成）
                            scale = Math.min(scale, 1.0);
                        } else if (animState === 'pause') {
                            scale = 1.0; // 暂停300ms期间保持最大尺寸
                        } else if (animState === 'shrinking1') {
                            const adjustedProgress = Math.max(phaseProgress, 0.001);
                            scale = 1.0 - adjustedProgress * 0.16; // 1.0 → 0.84（100ms内完成）
                        } else if (animState === 'shrinking2') {
                            scale = 0.84 - phaseProgress * 0.14; // 0.84 → 0.7（100ms内完成）
                        } else if (animState === 'shrinking3') {
                            scale = 0.7 - phaseProgress * 0.2; // 0.7 → 0.5（100ms内完成）
                        }

                        // -------------------------- 绘制逻辑 --------------------------
                        const actualY = (y + offsetY) - yOffset;

                        ctx.save();
                        const totalWidth = numStr.length * numSpacing;
                        const rightAnchorX = x + totalWidth;
                        ctx.translate(rightAnchorX, actualY);
                        ctx.scale(scale, scale);
                        ctx.translate(-rightAnchorX, -actualY);

                        // 绘制前缀图标（如“+”号）
                        ctx.drawImage(g.numbersImages[type][10], x - 5, actualY + 3);
                        // 绘制数字
                        let currentX = x;
                        for (let i = 0; i < numStr.length; i++) {
                            currentX += numSpacing;
                            ctx.drawImage(g.numbersImages[type][parseInt(numStr[i], 10)], currentX, actualY);
                        }
                        ctx.restore();
                    },
                    // 正常伤害的动画
                    normal: () => {
                        // -------------------------- 各阶段配置（整合你的时长和位移参数） --------------------------
                        // 时长参数（用户指定）
                        const GROW1_DURATION = 37.5;     // 第一生长阶段时长 - 放大  900ms ÷ 24 = 37.5ms / 帧 × 4 
                        const GROW2_DURATION = 37.5;     // 第二生长阶段时长 - 缩小1
                        const PAUSE_DURATION = 37.5;    // 第三： 缩小2
                        const SHRINK1_DURATION = 225;  // 第一收缩阶段时长：缓慢 上升
                        const SHRINK2_DURATION = 75;  // 第二收缩阶段时长：快速 上升

                        // 位移参数（用户指定的阶段移动距离）
                        const GROW1_MOVE = 15.65;       // growing1→growing2 移动距离
                        const GROW2_MOVE = -4;      // growing2→pause 移动距离
                        const PAUSE_MOVE = -4;
                        const SHRINK1_MOVE = 31.25;     // pause→shrinking1 移动距离
                        const SHRINK2_MOVE = 52.45;     // shrinking1→shrinking2 移动距离

                        // 计算各阶段终点位置（用于进度计算）
                        const GROW1_END = GROW1_MOVE;
                        const GROW2_END = GROW1_END + GROW2_MOVE;
                        const PAUSE_POS = GROW2_END + PAUSE_MOVE;
                        const SHRINK1_END = PAUSE_POS + SHRINK1_MOVE;

                        const now = Date.now();

                        // -------------------------- 阶段逻辑处理（使用指定时长和位移） --------------------------
                        if (animState === 'growing1') {
                            if (!timestamps.grow1) timestamps.grow1 = now;
                            phaseProgress = Math.min(1, (now - timestamps.grow1) / GROW1_DURATION);
                            yOffset = phaseProgress * GROW1_END;
                            scale = 1.02 + phaseProgress * 0.27; // 0.5 → 1（50ms内完成）

                            if (phaseProgress >= 1) {
                                animState = 'growing2';
                                phaseProgress = 0;
                                timestamps.grow1 = null;
                            }
                        } else if (animState === 'growing2') {
                            if (!timestamps.grow2) timestamps.grow2 = now;
                            phaseProgress = Math.min(1, (now - timestamps.grow2) / GROW2_DURATION);
                            yOffset = GROW1_END + (phaseProgress * GROW2_MOVE);
                            scale = 1.29 - phaseProgress * 0.14; // 1.0 → 0.75（50ms内完成）

                            if (phaseProgress >= 1) {
                                animState = 'pause';
                                pauseStartTime = now;
                                phaseProgress = 0;
                                timestamps.grow2 = null;
                            }
                        } else if (animState === 'pause') {
                            if (!timestamps.pause) timestamps.pause = now;
                            phaseProgress = Math.min(1, (now - timestamps.pause) / PAUSE_DURATION);
                            yOffset = GROW2_END + (phaseProgress * PAUSE_MOVE);
                            scale = 1.15 - phaseProgress * 0.16;

                            if (now - pauseStartTime >= PAUSE_DURATION) {
                                animState = 'shrinking1';
                                timestamps.pause = null;
                            }
                        } else if (animState === 'shrinking1') {
                            if (!timestamps.shrink1) timestamps.shrink1 = now;
                            phaseProgress = Math.min(1, (now - timestamps.shrink1) / SHRINK1_DURATION);
                            yOffset = PAUSE_POS + (phaseProgress * SHRINK1_MOVE); // 从71.95移动到94.05
                            const adjustedProgress = Math.max(phaseProgress, 0.001);
                            scale = 0.99 + phaseProgress * 0.009; // 1.0 → 0.84（100ms内完成） 

                            if (phaseProgress >= 1) {
                                animState = 'shrinking2';
                                phaseProgress = 0;
                                timestamps.shrink1 = null;
                            }
                        } else if (animState === 'shrinking2') {
                            if (!timestamps.shrink2) timestamps.shrink2 = now;
                            phaseProgress = Math.min(1, (now - timestamps.shrink2) / SHRINK2_DURATION);
                            yOffset = SHRINK1_END + (phaseProgress * SHRINK2_MOVE); // 从94.05移动到101.5

                            if (phaseProgress >= 1) {
                                isAnimComplete = true;
                                phaseProgress = 0;
                                timestamps.shrink2 = null;
                            }
                        }

                        // -------------------------- 绘制逻辑 --------------------------
                        const actualY = (y + offsetY) - yOffset;

                        ctx.save();
                        const totalWidth = numStr.length * numSpacing;
                        const rightAnchorX = x + totalWidth;
                        ctx.translate(rightAnchorX, actualY);
                        ctx.scale(scale, scale);
                        ctx.translate(-rightAnchorX, -actualY);

                        // 绘制前缀图标（如“+”号）
                        ctx.drawImage(g.numbersImages[type][10], x, actualY + 10);
                        // 绘制数字
                        let currentX = x;
                        for (let i = 0; i < numStr.length; i++) {
                            currentX += numSpacing;
                            ctx.drawImage(g.numbersImages[type][parseInt(numStr[i], 10)], currentX, actualY);
                        }
                        ctx.restore();
                    },
                    hit: () => {
                        // -------------------------- 各阶段配置（整合你的时长和位移参数） --------------------------
                        // 时长参数（用户指定）
                        const ENLARGETOUP_DURATION = 40;     // 第一生长阶段时长 - 放大  
                        const REDUCETOUP1_DURATION = 40;     // 第二生长阶段时长 - 缩小1
                        const REDUCETODOWN1_DURATION = 40;  // 第一收缩阶段时长：缓慢 上升
                        const REDUCETOUP2_DURATION = 75;    // 第二收缩阶段时长：快速 上升
                        const REDUCETODOWN2_DURATION = 40;
                        const REDUCETODOWN3_DURATION = 40;
                        const MOVETOUP_DURATION = 40;       // 向上移动

                        // 位移参数（用户指定的阶段移动距离）
                        const ENLARGETOUP_MOVE = 73.70;     // 第一生长阶段移动距离
                        const REDUCETOUP1_MOVE = 4.75;      // 第二生长阶段移动距离
                        const REDUCETODOWN1_MOVE = -31.1;   // 第一收缩阶段移动距离
                        const REDUCETOUP2_MOVE = 7.35;      // 第二收缩阶段移动距离
                        const REDUCETODOWN2_MOVE = -6.7;
                        const REDUCETODOWN3_MOVE = -24.2;
                        const MOVETOUP_MOVE = 36.85;        // 向上移动

                        // 计算各阶段终点位置（用于进度计算）
                        const ENLARGETOUP_END = ENLARGETOUP_MOVE;
                        const REDUCETOUP1_END = ENLARGETOUP_END + REDUCETOUP1_MOVE;
                        const REDUCETODOWN1_END = REDUCETOUP1_END + REDUCETODOWN1_MOVE;
                        const REDUCETOUP2_END = REDUCETODOWN1_END + REDUCETOUP2_MOVE;
                        const REDUCETODOWN2_END = REDUCETOUP2_END + REDUCETODOWN2_MOVE;
                        const REDUCETODOWN3_END = REDUCETODOWN2_END + REDUCETODOWN3_MOVE;
                        const MOVETOUP_END = REDUCETODOWN3_END + MOVETOUP_MOVE;

                        const now = Date.now();

                        // -------------------------- 阶段逻辑处理（使用指定时长和位移） --------------------------
                        if (animState === 'growing1') {
                            if (!timestamps.enlargeUp) timestamps.enlargeUp = now;
                            phaseProgress = Math.min(1, (now - timestamps.enlargeUp) / ENLARGETOUP_DURATION);
                            yOffset = phaseProgress * ENLARGETOUP_END;
                            scale = 1.87 + phaseProgress * 1.49; // 放大

                            if (phaseProgress >= 1) {
                                animState = 'reduceToUp1';
                                phaseProgress = 0;
                                timestamps.enlargeUp = null;
                            }
                        } else if (animState === 'reduceToUp1') {
                            if (!timestamps.reduceUp1) timestamps.reduceUp1 = now;
                            phaseProgress = Math.min(1, (now - timestamps.reduceUp1) / REDUCETOUP1_DURATION);
                            yOffset = ENLARGETOUP_END + (phaseProgress * REDUCETOUP1_MOVE);
                            scale = 3.36 - phaseProgress * 0.22; // 缩小

                            if (phaseProgress >= 1) {
                                animState = 'reduceToDown1';
                                phaseProgress = 0;
                                timestamps.reduceUp1 = null;
                            }
                        } else if (animState === 'reduceToDown1') {
                            if (!timestamps.reduceDown1) timestamps.reduceDown1 = now;
                            phaseProgress = Math.min(1, (now - timestamps.reduceDown1) / REDUCETODOWN1_DURATION);
                            yOffset = REDUCETOUP1_END + (phaseProgress * REDUCETODOWN1_MOVE);
                            scale = 3.14 - phaseProgress * 0.22;

                            if (phaseProgress >= 1) {
                                animState = 'reduceToUp2';
                                phaseProgress = 0;
                                timestamps.reduceDown1 = null;
                            }
                        } else if (animState === 'reduceToUp2') {
                            if (!timestamps.reduceUp2) timestamps.reduceUp2 = now;
                            phaseProgress = Math.min(1, (now - timestamps.reduceUp2) / REDUCETOUP2_DURATION);
                            yOffset = REDUCETODOWN1_END + (phaseProgress * REDUCETOUP2_MOVE);
                            scale = 2.92 - phaseProgress * 0.22;

                            if (phaseProgress >= 1) {
                                animState = 'reduceToDown2';
                                phaseProgress = 0;
                                timestamps.reduceUp2 = null;
                            }
                        } else if (animState === 'reduceToDown2') {
                            if (!timestamps.reduceDown2) timestamps.reduceDown2 = now;
                            phaseProgress = Math.min(1, (now - timestamps.reduceDown2) / REDUCETODOWN2_DURATION);
                            yOffset = REDUCETOUP2_END + (phaseProgress * REDUCETODOWN2_MOVE);
                            scale = 2.70 - phaseProgress * 1.04;

                            if (phaseProgress >= 1) {
                                animState = 'reduceToDown3';
                                phaseProgress = 0;
                                timestamps.reduceDown2 = null;
                            }
                        } else if (animState === 'reduceToDown3') {
                            if (!timestamps.reduceDown3) timestamps.reduceDown3 = now;
                            phaseProgress = Math.min(1, (now - timestamps.reduceDown3) / REDUCETODOWN3_DURATION);
                            yOffset = REDUCETODOWN2_END + (phaseProgress * REDUCETODOWN3_MOVE);
                            scale = 1.66 - phaseProgress * 0.05;

                            if (phaseProgress >= 1) {
                                animState = 'moveToUp';
                                phaseProgress = 0;
                                timestamps.reduceDown3 = null;
                            }
                        } else if (animState === 'moveToUp') {
                            if (!timestamps.moveUp) timestamps.moveUp = now;
                            phaseProgress = Math.min(1, (now - timestamps.moveUp) / MOVETOUP_DURATION);
                            yOffset = REDUCETODOWN3_END + (phaseProgress * MOVETOUP_MOVE);
                            scale = 1.61;

                            if (phaseProgress >= 1) {
                                isAnimComplete = true;
                                phaseProgress = 0;
                                timestamps.moveUp = null;
                            }
                        }

                        // -------------------------- 绘制逻辑 --------------------------
                        const actualY = (y + offsetY) - yOffset;

                        ctx.save();
                        const totalWidth = numStr.length * numSpacing;
                        const rightAnchorX = x + totalWidth;
                        ctx.translate(rightAnchorX, actualY);
                        ctx.scale(scale, scale);
                        ctx.translate(-rightAnchorX, -actualY);

                        // 绘制前缀图标（如“+”号）
                        ctx.drawImage(g.numbersImages[type][10], x - 7, actualY + 12);
                        // 绘制数字
                        let currentX = x;
                        for (let i = 0; i < numStr.length; i++) {
                            currentX += numSpacing;
                            ctx.drawImage(g.numbersImages[type][parseInt(numStr[i], 10)], currentX, actualY);
                        }
                        ctx.restore();
                    }
                };
            }

            // 执行对应类型的动画
            if (getTypeFun()[type]) {
                getTypeFun()[type]();
            }

            // -------------------------- 动画结束：重置当前动画实例状态 --------------------------
            if (isAnimComplete) {
                // 重置动画状态
                animState = 'growing1';
                phaseProgress = 0;
                pauseStartTime = 0;
                yOffset = 0;
                isAnimComplete = false;
                scale = 0.5;
                timestamps = {}; // 清空时间戳
                anim.isDoNumAn = false;
                anim.type = "";

                // 可选：如果需要回调，执行回调
                if (typeof cb === 'function') {
                    cb();
                }
            }

            // -------------------------- 保存当前动画实例的状态 --------------------------
            Object.assign(anim, {
                animState,
                phaseProgress,
                pauseStartTime,
                yOffset,
                isAnimComplete,
                scale,
                timestamps
            });
        });

        // 清理已完成的动画实例（可选：避免队列无限增长）
        targetData.animQueue = targetData.animQueue.filter(anim => {
            return !(anim.isDoNumAn === false && anim.type === "");
        });

    }

    // // 解决冲突 - 绘制BOSS的
    // // 比如异常、连续治疗
    // drawNumbers(targetKey) {
    //     const g = this;
    //     let {
    //         type, value, isDoNumAn, numSpacing, offsetY, x, y,
    //         animState = 'growing1',
    //         phaseProgress = 0,
    //         pauseStartTime = 0,
    //         yOffset = 0,
    //         isAnimComplete = false,
    //         scale = 0.5,
    //         cb = null
    //     } = g.fightNumObj[targetKey];

    //     if (!isDoNumAn || type === 'attributes' || type === 'miss' || type === '') return;

    //     function getTypeFun() {
    //         const ctx = g.context;
    //         const numStr = value.toString();
    //         return {
    //             addHp: () => {
    //                 // -------------------------- 各阶段配置（整合你的时长和位移参数） --------------------------
    //                 // 时长参数（用户指定）
    //                 const GROW1_DURATION = 50;     // 第一生长阶段时长：50ms
    //                 const GROW2_DURATION = 50;     // 第二生长阶段时长：50ms
    //                 const PAUSE_DURATION = 300;    // 暂停阶段时长：300ms
    //                 const SHRINK1_DURATION = 50;  // 第一收缩阶段时长：100ms
    //                 const SHRINK2_DURATION = 50;  // 第二收缩阶段时长：100ms
    //                 const SHRINK3_DURATION = 100;  // 第三收缩阶段时长：100ms

    //                 // 位移参数（用户指定的阶段移动距离）
    //                 const GROW1_MOVE = 37.9;       // growing1→growing2 移动距离
    //                 const GROW2_MOVE = 34.05;      // growing2→pause 移动距离
    //                 const SHRINK1_MOVE = 22.1;     // pause→shrinking1 移动距离
    //                 const SHRINK2_MOVE = 7.45;     // shrinking1→shrinking2 移动距离
    //                 const SHRINK3_MOVE = 3.55;     // shrinking2→shrinking3 移动距离

    //                 // 计算各阶段终点位置（用于进度计算）
    //                 const GROW1_END = GROW1_MOVE;
    //                 const GROW2_END = GROW1_END + GROW2_MOVE;
    //                 const PAUSE_POS = GROW2_END;
    //                 const SHRINK1_END = PAUSE_POS + SHRINK1_MOVE;
    //                 const SHRINK2_END = SHRINK1_END + SHRINK2_MOVE;

    //                 const now = Date.now();

    //                 // -------------------------- 阶段逻辑处理（使用指定时长和位移） --------------------------
    //                 if (animState === 'growing1') {
    //                     if (!g.animGrow1StartTime) g.animGrow1StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animGrow1StartTime) / GROW1_DURATION);
    //                     yOffset = phaseProgress * GROW1_END; // 从0移动到37.9

    //                     if (phaseProgress >= 1) {
    //                         animState = 'growing2';
    //                         phaseProgress = 0;
    //                         g.animGrow1StartTime = null;
    //                     }
    //                 }
    //                 else if (animState === 'growing2') {
    //                     if (!g.animGrow2StartTime) g.animGrow2StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animGrow2StartTime) / GROW2_DURATION);
    //                     yOffset = GROW1_END + (phaseProgress * GROW2_MOVE); // 从37.9移动到71.95

    //                     if (phaseProgress >= 1) {
    //                         animState = 'pause';
    //                         pauseStartTime = now;
    //                         phaseProgress = 0;
    //                         g.animGrow2StartTime = null;
    //                     }
    //                 }
    //                 else if (animState === 'pause') {
    //                     yOffset = PAUSE_POS; // 固定在71.95位置
    //                     if (now - pauseStartTime >= PAUSE_DURATION) {
    //                         animState = 'shrinking1';
    //                     }
    //                 }
    //                 else if (animState === 'shrinking1') {
    //                     if (!g.animShrink1StartTime) g.animShrink1StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animShrink1StartTime) / SHRINK1_DURATION);
    //                     yOffset = PAUSE_POS + (phaseProgress * SHRINK1_MOVE); // 从71.95移动到94.05

    //                     if (phaseProgress >= 1) {
    //                         animState = 'shrinking2';
    //                         phaseProgress = 0;
    //                         g.animShrink1StartTime = null;
    //                     }
    //                 }
    //                 else if (animState === 'shrinking2') {
    //                     if (!g.animShrink2StartTime) g.animShrink2StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animShrink2StartTime) / SHRINK2_DURATION);
    //                     yOffset = SHRINK1_END + (phaseProgress * SHRINK2_MOVE); // 从94.05移动到101.5

    //                     if (phaseProgress >= 1) {
    //                         animState = 'shrinking3';
    //                         phaseProgress = 0;
    //                         g.animShrink2StartTime = null;
    //                     }
    //                 }
    //                 else if (animState === 'shrinking3') {
    //                     if (!g.animShrink3StartTime) g.animShrink3StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animShrink3StartTime) / SHRINK3_DURATION);
    //                     yOffset = SHRINK2_END + (phaseProgress * SHRINK3_MOVE); // 从101.5移动到105.05

    //                     if (phaseProgress >= 1) {
    //                         isAnimComplete = true;
    //                         g.animShrink3StartTime = null;
    //                     }
    //                 }

    //                 // -------------------------- 缩放逻辑（保持平滑过渡） --------------------------
    //                 if (animState === 'growing1') {
    //                     scale = 0.5 + phaseProgress * 0.25; // 0.5 → 0.75（50ms内完成）
    //                     scale = Math.min(scale, 0.75);
    //                 } else if (animState === 'growing2') {
    //                     scale = 0.75 + phaseProgress * 0.25; // 0.75 → 1.0（50ms内完成）
    //                     scale = Math.min(scale, 1.0);
    //                 } else if (animState === 'pause') {
    //                     scale = 1.0; // 暂停300ms期间保持最大尺寸
    //                 } else if (animState === 'shrinking1') {
    //                     const adjustedProgress = Math.max(phaseProgress, 0.001);
    //                     scale = 1.0 - adjustedProgress * 0.16; // 1.0 → 0.84（100ms内完成）
    //                 } else if (animState === 'shrinking2') {
    //                     scale = 0.84 - phaseProgress * 0.14; // 0.84 → 0.7（100ms内完成）
    //                 } else if (animState === 'shrinking3') {
    //                     scale = 0.7 - phaseProgress * 0.2; // 0.7 → 0.5（100ms内完成）
    //                 }

    //                 // -------------------------- 绘制逻辑 --------------------------
    //                 const actualY = (y + offsetY) - yOffset;

    //                 ctx.save();
    //                 const totalWidth = numStr.length * numSpacing;
    //                 const rightAnchorX = x + totalWidth;
    //                 ctx.translate(rightAnchorX, actualY);
    //                 ctx.scale(scale, scale);
    //                 ctx.translate(-rightAnchorX, -actualY);

    //                 // 绘制前缀图标（如“+”号）
    //                 ctx.drawImage(g.numbersImages[type][10], x - 5, actualY + 3);
    //                 // 绘制数字
    //                 let currentX = x;
    //                 for (let i = 0; i < numStr.length; i++) {
    //                     currentX += numSpacing;
    //                     ctx.drawImage(g.numbersImages[type][parseInt(numStr[i], 10)], currentX, actualY);
    //                 }
    //                 ctx.restore();
    //             },
    //             // 正常伤害的动画
    //             normal: () => {
    //                 // -------------------------- 各阶段配置（整合你的时长和位移参数） --------------------------
    //                 // 时长参数（用户指定）
    //                 const GROW1_DURATION = 37.5;     // 第一生长阶段时长 - 放大  900ms ÷ 24 = 37.5ms / 帧 × 4 
    //                 const GROW2_DURATION = 37.5;     // 第二生长阶段时长 - 缩小1
    //                 const PAUSE_DURATION = 37.5;    // 第三： 缩小2
    //                 const SHRINK1_DURATION = 225;  // 第一收缩阶段时长：缓慢 上升
    //                 const SHRINK2_DURATION = 75;  // 第二收缩阶段时长：快速 上升

    //                 // 位移参数（用户指定的阶段移动距离）
    //                 const GROW1_MOVE = 15.65;       // growing1→growing2 移动距离
    //                 const GROW2_MOVE = -4;      // growing2→pause 移动距离
    //                 const PAUSE_MOVE = -4;
    //                 const SHRINK1_MOVE = 31.25;     // pause→shrinking1 移动距离
    //                 const SHRINK2_MOVE = 52.45;     // shrinking1→shrinking2 移动距离

    //                 // 计算各阶段终点位置（用于进度计算）
    //                 const GROW1_END = GROW1_MOVE;
    //                 const GROW2_END = GROW1_END + GROW2_MOVE;
    //                 const PAUSE_POS = GROW2_END + PAUSE_MOVE;


    //                 const SHRINK1_END = PAUSE_POS + SHRINK1_MOVE;

    //                 const now = Date.now();

    //                 // alert(scale)
    //                 // -------------------------- 阶段逻辑处理（使用指定时长和位移） --------------------------
    //                 if (animState === 'growing1') {
    //                     if (!g.animGrow1StartTime) g.animGrow1StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animGrow1StartTime) / GROW1_DURATION);
    //                     yOffset = phaseProgress * GROW1_END;
    //                     // alert(actualY)  // 425
    //                     scale = 1.02 + phaseProgress * 0.27; // 0.5 → 1（50ms内完成）
    //                     // scale = Math.min(scale, 0.75);

    //                     if (phaseProgress >= 1) {
    //                         animState = 'growing2';
    //                         phaseProgress = 0;
    //                         g.animGrow1StartTime = null;
    //                     }
    //                 }
    //                 else if (animState === 'growing2') {
    //                     if (!g.animGrow2StartTime) g.animGrow2StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animGrow2StartTime) / GROW2_DURATION);
    //                     yOffset = GROW1_END + (phaseProgress * GROW2_MOVE);
    //                     // alert(actualY) // 409.35 
    //                     scale = 1.29 - phaseProgress * 0.14; // 1.0 → 0.75（50ms内完成）

    //                     if (phaseProgress >= 1) {
    //                         animState = 'pause';
    //                         pauseStartTime = now;
    //                         phaseProgress = 0;
    //                         g.animGrow2StartTime = null;
    //                     }
    //                 }
    //                 else if (animState === 'pause') {
    //                     // yOffset = PAUSE_POS; // 固定在71.95位置
    //                     if (!g.animGrow2StartTime) g.animGrow2StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animGrow2StartTime) / PAUSE_DURATION);
    //                     yOffset = GROW2_END + (phaseProgress * PAUSE_MOVE);
    //                     scale = 1.15 - phaseProgress * 0.16;
    //                     // alert(actualY) // 409.35
    //                     if (now - pauseStartTime >= PAUSE_DURATION) {
    //                         animState = 'shrinking1';
    //                     }
    //                 }
    //                 else if (animState === 'shrinking1') {
    //                     if (!g.animShrink1StartTime) g.animShrink1StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animShrink1StartTime) / SHRINK1_DURATION);
    //                     yOffset = PAUSE_POS + (phaseProgress * SHRINK1_MOVE); // 从71.95移动到94.05
    //                     const adjustedProgress = Math.max(phaseProgress, 0.001);
    //                     scale = 0.99 + phaseProgress * 0.009; // 1.0 → 0.84（100ms内完成） 

    //                     if (phaseProgress >= 1) {
    //                         animState = 'shrinking2';
    //                         phaseProgress = 0;
    //                         g.animShrink1StartTime = null;
    //                     }
    //                 }
    //                 else if (animState === 'shrinking2') {
    //                     if (!g.animShrink2StartTime) g.animShrink2StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animShrink2StartTime) / SHRINK2_DURATION);
    //                     yOffset = SHRINK1_END + (phaseProgress * SHRINK2_MOVE); // 从94.05移动到101.5
    //                     // scale = 0.75 - phaseProgress * 0.1535; // 0.84 → 0.7（100ms内完成）
    //                     if (phaseProgress >= 1) {
    //                         isAnimComplete = true;
    //                         phaseProgress = 0;
    //                         g.animShrink2StartTime = null;
    //                     }
    //                 }

    //                 // alert(animState + scale)
    //                 // // -------------------------- 缩放逻辑（保持平滑过渡） --------------------------
    //                 // if (animState === 'growing1') {
    //                 //     scale = 0.5 + phaseProgress * 0.25; // 0.5 → 1.75（50ms内完成）
    //                 //     scale = Math.min(scale, 0.75);
    //                 // } else if (animState === 'growing2') {

    //                 //     scale = 0.75 + phaseProgress * 0.25; // 0.75 → 1.0（50ms内完成）

    //                 // } else if (animState === 'pause') {
    //                 //     scale = 1; // 暂停300ms期间保持最大尺寸
    //                 // } else if (animState === 'shrinking1') {
    //                 //     const adjustedProgress = Math.max(phaseProgress, 0.001);
    //                 //     scale = 1 - phaseProgress * 0.1535; // 1.0 → 0.84（100ms内完成）
    //                 // } else if (animState === 'shrinking2') {
    //                 //     scale = 0.75 - phaseProgress * 0.1535; // 0.84 → 0.7（100ms内完成）
    //                 // } else if (animState === 'shrinking3') {
    //                 //     scale = 0.75 - phaseProgress * 0.1535; // 0.84 → 0.7（100ms内完成）
    //                 //     // scale = 0.7 - phaseProgress * 0.2; // 0.7 → 0.5（100ms内完成）
    //                 // }

    //                 // -------------------------- 绘制逻辑 --------------------------
    //                 // actualY控制动画的位置
    //                 const actualY = (y + offsetY) - yOffset;

    //                 ctx.save();
    //                 const totalWidth = numStr.length * numSpacing;
    //                 const rightAnchorX = x + totalWidth;
    //                 ctx.translate(rightAnchorX, actualY);
    //                 ctx.scale(scale, scale);
    //                 ctx.translate(-rightAnchorX, -actualY);

    //                 // 绘制前缀图标（如“+”号）
    //                 ctx.drawImage(g.numbersImages[type][10], x, actualY + 10);
    //                 // 绘制数字
    //                 let currentX = x;
    //                 for (let i = 0; i < numStr.length; i++) {
    //                     currentX += numSpacing;
    //                     ctx.drawImage(g.numbersImages[type][parseInt(numStr[i], 10)], currentX, actualY);
    //                 }
    //                 ctx.restore();
    //             },
    //             hit: () => {
    //                 // -------------------------- 各阶段配置（整合你的时长和位移参数） --------------------------
    //                 // 时长参数（用户指定）
    //                 const ENLARGETOUP_DURATION = 40;     // 第一生长阶段时长 - 放大  900ms ÷ 24 = 37.5ms / 帧 × 4 
    //                 const REDUCETOUP1_DURATION = 40;     // 第二生长阶段时长 - 缩小1
    //                 const REDUCETODOWN1_DURATION = 40;  // 第一收缩阶段时长：缓慢 上升
    //                 const REDUCETOUP2_DURATION = 75;  // 第二收缩阶段时长：快速 上升
    //                 const REDUCETODOWN2_DURATION = 40;
    //                 const REDUCETODOWN3_DURATION = 40;
    //                 const MOVETOUP_DURATION = 40;  // 向上移动

    //                 // 位移参数（用户指定的阶段移动距离）
    //                 const ENLARGETOUP_MOVE = 73.70;     // 第一生长阶段时长 - 放大  900ms ÷ 24 = 37.5ms / 帧 × 4 
    //                 const REDUCETOUP1_MOVE = 4.75;     // 第二生长阶段时长 - 缩小1
    //                 const REDUCETODOWN1_MOVE = -31.1;  // 第一收缩阶段时长：缓慢 上升
    //                 const REDUCETOUP2_MOVE = 7.35;  // 第二收缩阶段时长：快速 上升
    //                 const REDUCETODOWN2_MOVE = -6.7;
    //                 const REDUCETODOWN3_MOVE = -24.2;
    //                 const MOVETOUP_MOVE = 36.85;  // 向上移动

    //                 // 计算各阶段终点位置（用于进度计算）
    //                 const ENLARGETOUP_END = ENLARGETOUP_MOVE;     // 第一生长阶段时长 - 放大  900ms ÷ 24 = 37.5ms / 帧 × 4 
    //                 const REDUCETOUP1_END = ENLARGETOUP_END + REDUCETOUP1_MOVE;     // 第二生长阶段时长 - 缩小1
    //                 const REDUCETODOWN1_END = REDUCETOUP1_END + REDUCETODOWN1_MOVE;  // 第一收缩阶段时长：缓慢 上升
    //                 const REDUCETOUP2_END = REDUCETODOWN1_END + REDUCETOUP2_MOVE;  // 第二收缩阶段时长：快速 上升
    //                 const REDUCETODOWN2_END = REDUCETOUP2_END + REDUCETODOWN2_MOVE;
    //                 const REDUCETODOWN3_END = REDUCETODOWN2_END + REDUCETODOWN3_MOVE;
    //                 const MOVETOUP_END = REDUCETODOWN3_END + MOVETOUP_MOVE;  // 向上移动

    //                 const now = Date.now();

    //                 // -------------------------- 阶段逻辑处理（使用指定时长和位移） --------------------------
    //                 if (animState === 'growing1') {
    //                     if (!g.animGrow1StartTime) g.animGrow1StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animGrow1StartTime) / ENLARGETOUP_DURATION);
    //                     yOffset = phaseProgress * ENLARGETOUP_END;
    //                     // alert(actualY)  // 425
    //                     scale = 1.87 + phaseProgress * 1.49; // 0.5 → 1（50ms内完成）
    //                     // scale = Math.min(scale, 0.75);

    //                     if (phaseProgress >= 1) {
    //                         animState = 'reduceToUp1';
    //                         phaseProgress = 0;
    //                         g.animGrow1StartTime = null;
    //                     }
    //                 }
    //                 else if (animState === 'reduceToUp1') {
    //                     if (!g.animGrow2StartTime) g.animGrow2StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animGrow2StartTime) / REDUCETOUP1_DURATION);
    //                     yOffset = ENLARGETOUP_END + (phaseProgress * REDUCETOUP1_MOVE);
    //                     // alert(actualY) // 409.35 
    //                     scale = 3.36 - phaseProgress * 0.22; // 1.0 → 0.75（50ms内完成）

    //                     if (phaseProgress >= 1) {
    //                         animState = 'reduceToDown1';
    //                         pauseStartTime = now;
    //                         phaseProgress = 0;
    //                         g.animGrow2StartTime = null;
    //                     }
    //                 }
    //                 else if (animState === 'reduceToDown1') {
    //                     // yOffset = PAUSE_POS; // 固定在71.95位置
    //                     if (!g.animGrow2StartTime) g.animGrow2StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animGrow2StartTime) / REDUCETODOWN1_DURATION);
    //                     yOffset = REDUCETOUP1_END + (phaseProgress * REDUCETODOWN1_MOVE);
    //                     scale = 3.14 - phaseProgress * 0.22;
    //                     // alert(actualY) // 409.35
    //                     if (phaseProgress >= 1) {
    //                         animState = 'reduceToUp2';
    //                     }
    //                 }
    //                 else if (animState === 'reduceToUp2') {
    //                     if (!g.animShrink1StartTime) g.animShrink1StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animShrink1StartTime) / REDUCETOUP2_DURATION);
    //                     yOffset = REDUCETODOWN1_END + (phaseProgress * REDUCETOUP2_MOVE); // 从71.95移动到94.05
    //                     const adjustedProgress = Math.max(phaseProgress, 0.001);
    //                     scale = 2.92 - phaseProgress * 0.22; // 1.0 → 0.84（100ms内完成） 

    //                     if (phaseProgress >= 1) {
    //                         animState = 'reduceToDown2';
    //                         phaseProgress = 0;
    //                         g.animShrink1StartTime = null;
    //                     }
    //                 }
    //                 else if (animState === 'reduceToDown2') {
    //                     if (!g.animShrink2StartTime) g.animShrink2StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animShrink2StartTime) / REDUCETODOWN2_DURATION);
    //                     yOffset = REDUCETOUP2_END + (phaseProgress * REDUCETODOWN2_MOVE); // 从94.05移动到101.5
    //                     scale = 2.70 - phaseProgress * 1.04; // 0.84 → 0.7（100ms内完成）
    //                     if (phaseProgress >= 1) {
    //                         animState = 'reduceToDown3';
    //                         phaseProgress = 0;
    //                         g.animShrink2StartTime = null;
    //                     }
    //                 }
    //                 else if (animState === 'reduceToDown3') {
    //                     if (!g.animShrink2StartTime) g.animShrink2StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animShrink2StartTime) / REDUCETODOWN3_DURATION);
    //                     yOffset = REDUCETODOWN2_END + (phaseProgress * REDUCETODOWN3_MOVE); // 从94.05移动到101.5
    //                     scale = 1.66 - phaseProgress * 0.05; // 0.84 → 0.7（100ms内完成）
    //                     if (phaseProgress >= 1) {
    //                         animState = 'moveToUp';
    //                         phaseProgress = 0;
    //                         g.animShrink2StartTime = null;
    //                     }
    //                 }
    //                 else if (animState === 'moveToUp') {
    //                     if (!g.animShrink2StartTime) g.animShrink2StartTime = now;
    //                     phaseProgress = Math.min(1, (now - g.animShrink2StartTime) / MOVETOUP_DURATION);
    //                     yOffset = REDUCETODOWN3_END + (phaseProgress * MOVETOUP_MOVE); // 从94.05移动到101.5
    //                     scale = 1.61;
    //                     if (phaseProgress >= 1) {
    //                         isAnimComplete = true;
    //                         phaseProgress = 0;
    //                         g.animShrink2StartTime = null;
    //                     }
    //                 }

    //                 // -------------------------- 绘制逻辑 --------------------------
    //                 // actualY控制动画的位置
    //                 const actualY = (y + offsetY) - yOffset;

    //                 ctx.save();
    //                 const totalWidth = numStr.length * numSpacing;
    //                 const rightAnchorX = x + totalWidth;
    //                 ctx.translate(rightAnchorX, actualY);
    //                 ctx.scale(scale, scale);
    //                 ctx.translate(-rightAnchorX, -actualY);

    //                 // 绘制前缀图标（如“+”号）
    //                 ctx.drawImage(g.numbersImages[type][10], x - 7, actualY + 12);
    //                 // 绘制数字
    //                 let currentX = x;
    //                 for (let i = 0; i < numStr.length; i++) {
    //                     currentX += numSpacing;
    //                     ctx.drawImage(g.numbersImages[type][parseInt(numStr[i], 10)], currentX, actualY);
    //                 }
    //                 ctx.restore();
    //             }
    //         }
    //     }
    //     getTypeFun()[type]()

    //     // -------------------------- 动画结束：重置所有状态 --------------------------
    //     if (isAnimComplete) {
    //         animState = 'growing1';
    //         phaseProgress = 0;
    //         pauseStartTime = 0;
    //         yOffset = 0;
    //         isAnimComplete = false;
    //         scale = 0.5;
    //         // 重置所有阶段时间戳
    //         g.animGrow1StartTime = null;
    //         g.animGrow2StartTime = null;
    //         g.animShrink1StartTime = null;
    //         g.animShrink2StartTime = null;
    //         g.animShrink3StartTime = null;
    //         g.fightNumObj[targetKey].isDoNumAn = false;
    //         g.fightNumObj[targetKey].type = ""
    //     }


    //     // -------------------------- 保存当前状态 --------------------------
    //     g.fightNumObj[targetKey] = {
    //         ...g.fightNumObj[targetKey],
    //         animState,
    //         phaseProgress,
    //         pauseStartTime,
    //         yOffset,
    //         isAnimComplete,
    //         scale
    //     };
    // }

    /**
     * 绘制逃跑退场动画
     */
    drawEscape() {
        let g = this,
            an = g.fightAn['escapeAn'],
            ctx = g.context

        an.x = 400
        an.y = 80
        an.animationCallback = () => {
            g.isFightOver = true
        }
        an.draw(ctx)
    }

    /**
     * 绘制BOSS失败退场
     */
    drawFailEffect() {
        let g = this,
            an = g.fightOverAn,
            ctx = g.context

        an['failEffect'].x = -175
        an['failEffect'].y = -580
        // 做完退场动画证明战斗结束
        an['failEffect'].animationCallback = () => {
            g.isFightOver = true
        }
        // an['failEffect'].isDoSkillAn = true
        an['failEffect'].draw(ctx)
    }

    /**
     * 玩家胜利面板和失败面板
     */
    drawFightOver() {
        let g = this,
            an = g.fightOverAn,
            panel = g.fightStatusPanel,
            ctx = g.context

        // if (g.currentAttackYabied && g.currentAttackYabied.currentLife <= 0) {
        //     g.currentAttackYabied.isDel = true
        //     g.isFightOver = true
        // }

        // if (g.fightNumObj.isAnimComplete) {
        //     alert('动画完成')
        // }

        if (g.isFightOver) {

            // 黑色遮罩
            ctx.fillStyle = `rgba(0, 0, 0, 0.55)`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // 如果boss挂了，则玩家胜利
            if (_main.boss[0].isDel) {

                // 关键：只播放一次，要不然会一直打断，音频播放不了
                // 防重复调用
                // if (g.auPlayOnce) {
                //     // 播放胜利之歌
                //     g.changeAudio(allAudio.fightWinAu)
                //     g.auPlayOnce = false
                // }

                ctx.drawImage(panel['win'], 350, 115)

                an['win'].x = 370
                an['win'].y = 178
                an['win'].isDoSkillAn = true

                an['win'].animationCallback = () => {
                    an['winStar'].x = 495
                    an['winStar'].y = 222
                    an['winStar'].isDoSkillAn = true

                    an['winWait'].x = 476
                    an['winWait'].y = 210
                    an['winWait'].isDoSkillAn = true
                }

                if (an['winStar'].isDoSkillAn) {
                    ctx.drawImage(panel['winLogo'], 460, 218)
                    an['winStar'].draw(ctx, false)
                    an['winWait'].draw(ctx, false)
                } else {
                    an['win'].draw(ctx)
                }
            }
            // 我方全部亚比阵亡或者逃跑了
            if (g.isPetsDel() || g.isEscape) {
                ctx.drawImage(panel['lose'], 370, 178)
                an['lose'].x = 455
                an['lose'].y = 260
                an['lose'].isDoSkillAn = true
                an['lose'].draw(ctx)
                // if (g.auPlayOnce) {
                //     // 播放失败之歌
                //     g.changeAudio(allAudio.fightLoseAu)
                //     g.auPlayOnce = false
                // }
            }
        }
    }

    // 更新角色状态
    updateImage(pets, boss) {
        let g = this,
            cxt = g.context

        // 解决回合制带来的错误 
        if (_main.isPlayerTurn) {
            pets.forEach(function (pets) {
                // 判断是否进入攻击状态
                // pets.canAttack()
                // pets.changeAnimation('attack')
                // pets.changeAnimation('run')
                // 更新状态
                pets.update(g)
            })
            boss.forEach(function (boss) {
                // 更新状态
                boss.update(g)
            })
        } else {
            boss.forEach(function (boss) {
                // 更新状态
                boss.update(g)
            })
            pets.forEach(function (pets) {
                // 判断是否进入攻击状态
                // 更新状态
                pets.update(g)
            })
        }

        // buttons.forEach(function (button) {
        //     button.type === 'capture' ? button.changeStatus('down') : null
        // })
    }

    // 注册事件
    // registerAction(key, callback) {
    //     this.actions[key] = callback
    // }


    // 绘制BOSS用药
    handleBossPPSkillAn() {
        let self = this,
            an = self.fightAn['revertHp'],
            images = an.images,
            ctx = self.context,
            len = images.length

        if (!an.isDoSkillAn) return
        an.imgIdx += 1
        // 缓解一下速度
        let index = Math.round(an.imgIdx / 2) + 1

        // 最后一帧，动画结束
        if (index === len - 1) {
            an.imgIdx = 0
            // 停止动画效果
            an.isDoSkillAn = false

            let content = `恢复了20点PP`
            self.currentSkill = {
                type: "bossUsePP",
                name: 'PP'
            }

            // 填充消息框
            self.sendMsgToPanel(_main.boss[0], null, content)
            // 前提亚比没阵亡
            // 触发回调
            if (typeof an.animationCallback === 'function') {
                an.animationCallback(); // 执行回调
                an.animationCallback = null; // 清空回调，避免重复触发
            }
        }

        ctx.drawImage(images[index], _main.boss_info.x - 185, -100)
    }

    refreshFightPanel() {
        // 当前按钮回到战斗
        // this.currentBtn = _main.buttons[2]
        // window._main.buttons.forEach(item => {
        //     item.type === 'battle' ? item.changeStatus('down') : item.changeStatus('up');
        // });
        let g = this
        g.flashButtonsStatus()
        window._main.skill_panels.forEach(item => {
            item.isClick = true
        });
    }

    // TODO 判断玩家是否优先攻击，由速度值做比较
    refreshPlayerTurn() {
        // alert(_main.boss[0].attri)
        // 暂时设为真
        if (_main.boss[0].attri.speed <= _main.pets[0].attri.speed) {
            _main.isPlayerTurn = true
        } else {
            _main.isPlayerTurn = false
        }
    }
    // 检查我方亚比是否全部阵亡
    isPetsDel() {
        let pets = _main.petPkg
        let lifePets = pets.filter((item) => {
            return !item.isDel
        })
        return lifePets.length === 0
    }

    // 统一处理Boss的战斗动画
    handleBossFightMovie(skill) {
        if (!skill.triggerPet || skill.triggerPet.type !== 'boss') return

        // 排除boss用pp
        if (skill?.type !== "bossUsePP") {
            // 前提是可以行动
            if (skill.type === 'attributes' && skill.triggerPet.currentIsAct) {
                // 魔力
                _main.boss[0].currentFightMovieStatus = 'HalfHp'
                if (skill.name === '魔高一丈') {
                    // 魔高一丈
                    _main.boss[0].currentFightMovieStatus = 'Powerful'
                }
            } else {
                if (_main.boss[0].fightAnimation['Stronger'].anLock) {
                    // 当亚比血量低于一半
                    if (_main.pets[0].currentLife < _main.pets[0].attri.life / 2) {
                        // 越战越勇
                        _main.boss[0].currentFightMovieStatus = 'Stronger'
                        _main.boss[0].fightAnimation['Stronger'].anLock = false
                    }
                }
            }
        }
    }

    // 设置战斗规矩
    // 开始倒计时10秒，双方选好技能，10秒倒计时结束后自动选技能，若10秒内选了则清空倒计时
    // 等待敌方进行选择技能，若双方都选好技能，则进行技能动画展示，伤害计算，血条的绘制
    // 回合结束则判断双方是否存活，若存活则进入下一个战斗，若有一方血条为0，则换下一宠，
    startFight() {
        // 0920
        let g = this
        let currentPetsIndex = window._main.currentPetsIndex
        // const pets = window._main.pets[0];    // 都是1，这是当前上场的亚比
        const boss = window._main.boss[0];

        // 暂时固定，当前选择的攻击对象，可拓展，使用碰撞检测
        // window._main.pets[0].currentAttackYabi = window._main.boss[0]
        // window._main.boss[0].currentAttackYabi = window._main.pets[0]

        // 1. 战斗状态：按钮置灰/禁用，技能面板恢复可点状态，BOSS自动选技能
        // 如果有阵亡就不需要恢复原样
        g.refreshFightPanel()
        // 2. 刷新优先权
        g.refreshPlayerTurn()

        // 战斗按钮
        // g.currentBtn = _main.buttons[2]

        // boss.isSelectSkill = false;
        // window._main.pets[0].isSelectSkill = false

        // 倒计时重置
        _main.fightDownCount = 0
        let skill = boss.autoAttack(g); // BOSS托管选技能

        // skill为空，代表pp已经用光
        // if (!skill) {
        //     // 使用pp
        //     _main.boss_skill[skillIndex - 1].currentPP = 1
        // }

        g.currentBossSkill = skill

        // 2. 封装“动画完成后继续战斗”的回调（避免重复逻辑）
        function afterAllAnimationsDone() {
            // 回合数 + 1
            _main.currentTurnCount++

            if (boss.isDel || g.isPetsDel()) {
                g.isFightOver = true
            } else {
                // 判断BOSS的血量，如果小于80%出现可捕捉的动画
                g.drawCatchableAn()

                // 动画全部完成：恢复倒计时，重置技能选择状态
                g.isPauseFightCountDown = false;
                g.currentSkill = null;  // 控制回合的
                boss.isSelectSkill = false;
                _main.pets[0].currentSkill = null
                _main.boss[0].currentSkill = null
                // _main.pets[0].currentSkill = null
                // _main.boss[0].currentSkill = null
                // 检查是否有一方阵亡：若都存活则继续战斗，否则结束
                // if (!window._main.pets[0].isDel && !boss.isDel) {
                //     // 用 setTimeout 避免同步递归，防止栈溢出
                //     setTimeout(() => g.startFight(), 0);
                // } else {
                //     // g.isFightOver = true
                // }
                // 用 setTimeout 避免同步递归，防止栈溢出
                setTimeout(() => g.startFight(), 0);
            }
        }

        // 3. 封装“技能选择完成后执行动画”的逻辑
        function executeSkillAnimations() {
            // 清除倒计时（动画期间暂停倒计时）
            g.isPauseFightCountDown = true;

            // 玩家回合：玩家先动画 → BOSS后动画
            if (_main.isPlayerTurn) {
                g.currentSkill = _main.pets[0].currentSkill

                // 计算闪避和暴击
                g.handleMissAndHit(_main.pets[0].currentSkill)

                _main.currentTurnPet = _main.pets[0]

                // 亚比做动画
                window._main.pets[0].doAnimation(_main.pets[0].currentSkill, g, () => {
                    console.log('玩家技能动画完成');

                    _main.currentTurnPet = _main.boss[0]

                    // 如果当前回合不能行动，还是要填充消息框
                    if (!_main.pets[0].currentIsAct) {
                        g.fillMsgPanel(false, 'pets', '')
                    }

                    // _main.isPlayerTurn = false

                    // 玩家动画结束后，执行BOSS动画
                    g.currentSkill = skill

                    let cb = () => {
                        console.log('BOSS技能动画完成');

                        // 如果当前回合不能行动，还是要填充消息框
                        if (!_main.boss[0].currentIsAct) {
                            g.fillMsgPanel(false, 'boss', '')
                        }
                        // 处理Boss的战斗动画
                        // g.handleBossFightMovie(skill)

                        // _main.isPlayerTurn = true
                        // BOSS动画结束后，继续战斗流程
                        afterAllAnimationsDone();
                    }
                    // BOSS没有pp了
                    if (!skill) {
                        // 使用pp恢复
                        g.fightAn['revertHp'].isDoSkillAn = true
                        g.fightAn['revertHp'].animationCallback = cb
                        // 恢复20点PP
                        // 所有技能的pp都加一遍
                        _main.boss_skill.forEach((skillItem, index) => {
                            skillItem.currentPP += 20
                            // 最大不能超过总数
                            skillItem.currentPP = Math.min(skillItem.pp, skillItem.currentPP)
                            // 将也修改
                            // _main.petPkg[petIndex].skill[index].currentPP = skillItem.currentPP
                        })
                    } else {
                        // 计算闪避和暴击
                        g.handleMissAndHit(skill)
                        boss.doAnimation(skill, g, cb);
                    }
                });

            }
            // BOSS回合：BOSS先动画 → 玩家后动画
            else {
                g.currentSkill = skill

                 _main.currentTurnPet = _main.boss[0]

                // 计算闪避和暴击
                g.handleMissAndHit(skill)

                let cb = () => {
                    console.log('BOSS技能动画完成');

                    // 计算闪避和暴击
                    g.handleMissAndHit(_main.pets[0].currentSkill)

                    // 如果当前回合不能行动，还是要填充消息框
                    if (!_main.boss[0].currentIsAct) {
                        g.fillMsgPanel(false, 'boss', '')
                    }

                    // 处理Boss的战斗动画
                    // g.handleBossFightMovie(skill)

                    // BOSS动画结束后，执行玩家动画
                    // window._main.isPlayerTurn = true
                    g.currentSkill = _main.pets[0].currentSkill
                    window._main.pets[0].doAnimation(_main.pets[0].currentSkill, g, () => {
                        console.log('玩家技能动画完成');

                        _main.currentTurnPet = _main.pets[0]

                        // 如果当前回合不能行动，还是要填充消息框
                        if (!_main.pets[0].currentIsAct) {
                            g.fillMsgPanel(false, 'pets', '')
                        }
                        // 玩家动画结束后，继续战斗流程
                        // window._main.isPlayerTurn = false
                        afterAllAnimationsDone();
                    });
                }
                // BOSS没有pp了
                if (!skill) {
                    // 使用pp恢复
                    g.fightAn['revertHp'].isDoSkillAn = true
                    g.fightAn['revertHp'].animationCallback = cb
                    // 恢复20点PP
                    // 所有技能的pp都加一遍
                    _main.boss_skill.forEach((skillItem, index) => {
                        skillItem.currentPP += 20
                        // 最大不能超过总数
                        skillItem.currentPP = Math.min(skillItem.pp, skillItem.currentPP)
                        // 将也修改
                        // _main.petPkg[petIndex].skill[index].currentPP = skillItem.currentPP
                    })
                } else {
                    boss.doAnimation(skill, g, cb);
                    // boss.doAnimation(skill, cb, g);
                }
            }
        }

        // 4. 检测双方是否都选择了技能（原轮询逻辑保留，用回调触发后续）
        if (g.skillCheckTimer) clearInterval(g.skillCheckTimer); // 清除旧定时器，避免重复
        g.skillCheckTimer = setInterval(() => {
            if (_main.pets[0].currentSkill !== null && boss.isSelectSkill) {
                clearInterval(g.skillCheckTimer); // 技能都选完，清除检测定时器
                executeSkillAnimations(); // 触发技能动画执行
            }
        }, 500);
    }

    // 设置逐帧动画
    setTimer(_main) {
        let g = this,
            boss = _main.boss
        // 事件集合
        // let actions = Object.keys(g.actions)
        // for (let i = 0; i < actions.length; i++) {
        //     let key = actions[i]
        // }
        // 清除画布
        g.context.clearRect(0, 0, g.canvas.width, g.canvas.height)
        console.log('g.state', g.state);
        // 准备状态
        if (g.state === g.state_LOADING) {
            // 绘制场景
            g.drawFightLoadBg()
            g.drawIcon()
            g.drawFightLoadBgMask()
        } else if (g.state === g.state_FIGHTNING) {
            // 绘制场景
            g.drawBg()
            // 更改亚比和boss的动作状态
            g.updateImage(window._main.pets, window._main.boss)
            // 绘制异常
            g.drawStatus()
            if (_main.currentTurnPet && _main.currentTurnPet.type === 'pets') {
                // 绘制BOSS - 冰拳艾斯
                g.drawBoss()
                // 绘制自己的宠物 - 神武月
                g.drawPets()
            } else {
                // 绘制自己的宠物 - 神武月
                g.drawPets()
                // 绘制BOSS - 冰拳艾斯
                g.drawBoss()
            }
            // BOSS恢复PP
            g.handleBossPPSkillAn()
            // 绘制技能特效
            g.drawSkillAn()
            // 绘制战斗界面
            g.drawFightBg()
            // 绘制倒计时
            g.drawFightCountDown()
            // 绘制面板
            // g.drawPanel()
            // 绘制Boss状态框
            g.drawBossPanel2()
            // 绘制Boss血条
            g.drawBossLife()
            // 绘制Boss状态框
            g.drawBossPanel1()
            // 绘制按钮
            g.drawButtons()
            // 绘制血条
            g.drawLife()
            // 绘制等级和名字
            g.drawPetOtherInfo()
            // 绘制boss的等级和名字
            g.drawBossInfo()
            // 绘制可捕捉的动画
            g.drawCatchableAn()
            // 绘制逃跑退场动画
            g.drawEscape()
            // 绘制失败退场动画
            g.drawFailEffect()
            // g.drawNumbers('addHp', 9499449, 200)
            // g.drawNumbers()
            g.drawNumbers('pets');
            g.drawNumbers('boss');
            // miss动画
            g.drawMissAn()
            // 绘制技能提示框
            g.drawPanel()
            // 暴击动画
            g.drawHitAn()
            // 胜利、失败面板和动画
            g.drawFightOver()
            // 绘制技能提示框
            g.drawTipView()
            // 绘制boss的战斗动画
            g.drawBossFightMovie()
            // 播放音频
            g.switchPlayAu()
            g.drawPetShowAn()
            // 功能区
            // 监听双方的生命状态
            // g.setLifeListener(_main.pets[0], _main.boss[0])
            // g.drawNumbers()
            // 绘制战斗状态
            // g.drawFightStatus()
        } else if (g.state === g.state_RUNNING) {
            // 绘制场景
            g.drawBg()
        } else if (g.state === g.state_STOP) {
            // 绘制场景
            g.drawBg()
        } else if (g.state === g.state_PLANTWON) { // 玩家胜利
            // 绘制场景
            g.drawBg()
        } else if (g.state === g.state_ZOMBIEWON) { // 对面胜利
            // 绘制场景
            g.drawBg()
        }
    }

    // 将鼠标坐标转换为Canvas坐标
    getCanvasPosition(event) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };
    }


    /**
     * 初始化函数
     * _main: 游戏入口函数对象
     */
    async init() {

        window.addEventListener('load', async () => {
            let g = this,
                _main = window._main,
                boss = window._main.boss[0],
                pets = window._main.pets[0]

            // 游戏状态为开始
            // g.state = g.state_START

            // 隐藏即为加载，打开是战斗
            // g.state = g.state_FIGHTNING

            // 初始化是战斗按钮
            g.currentBtn = _main.buttons[2]

            // await Promise.all([
            //     g.preloadFightImages(),
            //     g.preloadSkillText(),
            //     g.preloadAudio()
            // ]);
            // 开始战斗
            // g.startFight()

            g.state = g.state_LOADING


            // 在动画开始前调用预加载
            // g.preloadFightImages()
            // g.preloadSkillText()

            // 等待所有资源加载完成后再启动动画

            // 隐藏即为战斗，打开是加载
            // 并行加载所有资源
            if (g.state === g.state_FIGHTNING) {
                await Promise.all([
                    g.preloadFightImages(),
                    g.preloadSkillText(),
                    g.preloadAudio()
                ]);
                // 开始战斗
                g.startFight()
            } else {
                await Promise.all([
                    g.preloadLoadFightImages(),
                    // g.preloadAudio()
                ]);
            }

            // 隐藏即为加载，打开是战斗
            // await Promise.all([
            //     g.preloadLoadFightImages(),
            //     g.preloadFightImages(),
            //     g.preloadSkillText(),
            //     g.preloadAudio()
            // ]);


            // 加载核心任务
            await { task: () => g.preloadLoadFightImages(), weight: 40 }.task().then(() => {
                g.preloadLoadFightImagesOver = true
            });

            /**
             * 设置轮询定时器
             */
            // g.timer = setInterval(function () {
            //     g.setTimer(_main)
            // }, 500 / g.fps)

            // 新增requestAnimationFrame实现
            function animationLoop() {
                // 记录上一帧执行时间，用于控制实际帧率
                if (!g.lastTime) {
                    g.lastTime = performance.now();
                }

                const now = performance.now();
                const elapsed = now - g.lastTime;

                // 计算目标时间间隔（毫秒），与原setInterval保持一致
                const targetInterval = 500 / g.fps;

                // 当累计时间超过目标间隔时，执行动画更新
                if (elapsed >= targetInterval) {
                    g.setTimer(_main);
                    g.lastTime = now - (elapsed % targetInterval); // 修正时间偏差
                }

                // 继续下一帧循环
                g.animationId = requestAnimationFrame(animationLoop);
            }

            // 启动动画
            animationLoop();

            /**
             * 与浏览器刷新率一致
             * 性能消耗	可能更高（高频执行）
             * 希望动画以最大帧率运行时
             */
            // function animationLoop() {
            //     g.setTimer(_main);
            //     g.animationId = requestAnimationFrame(animationLoop);
            // }


            /**
             * 与浏览器刷新率一致
             * 性能消耗	可能更高（高频执行）
             * 希望动画以最大帧率运行时
             */
            // function animationLoop() {
            //     g.setTimer(_main);
            //     g.animationId = requestAnimationFrame(animationLoop);
            // }


            // 停止动画的方法（需要时调用）
            function stopAnimation() {
                if (g.animationId) {
                    cancelAnimationFrame(g.animationId);
                    g.animationId = null;
                }
            }


            // g.registerAction = function (key, callback) {
            //     g.actions[key] = callback
            // }

            // 按钮的碰撞检测
            function checkInCircle(x, y, button) {
                // 计算圆心的x坐标：按钮左上角x坐标 + 宽度的一半
                const centerX = button.x + button.d / 2;
                // 计算圆心的y坐标：按钮左上角y坐标 + 高度的一半
                const centerY = button.y + button.d / 2;
                // 计算鼠标与圆心的水平距离
                const dx = x - centerX;
                // 计算鼠标与圆心的垂直距离
                const dy = y - centerY;
                // 计算半径（宽度的一半）
                const radius = button.d / 2;
                // 根据勾股定理，判断鼠标是否在圆内
                return dx * dx + dy * dy <= radius * radius;
            }

            /**
             * 按钮的共同for逻辑
             * @param {*} x 
             * @param {*} y 
             * @param {*} fun1 
             * @param {*} fun2 
             */
            function bindCheckInCircleCB(x, y, fun1, fun2) {
                if (_main.pets[0].currentSkill) return
                /**
                 * 获取所有buttons
                 */
                let buttons = window._main.buttons
                // 进入道具按钮
                for (let i = 0; i < 5; i++) {
                    // 碰撞检测
                    if (checkInCircle(x, y, buttons[i])) {
                        fun1(buttons[i])
                        break
                    } else {
                        fun2(buttons[i])
                    }
                }
            }

            /**
             * 通用的，碰撞检测矩形
             */
            // function checkInRect(x, y, skill_panel) {
            //     let w = window._main.skill_panel_positions.w
            //     let h = window._main.skill_panel_positions.h
            //     return x <= (skill_panel.x + w) && x >= skill_panel.x &&
            //         y <= (skill_panel.y + h) && y >= skill_panel.y
            // }

            /**
             * 通用的检测矩形
             */
            function checkInRect(x, y, params) {
                let w = params.w
                let h = params.h
                return x <= (params.x + w) && x >= params.x &&
                    y <= (params.y + h) && y >= params.y
            }

            /**
             * 技能面板的共同逻辑
             */
            function bindCheckInRectCB(x, y, resolve, rejected = null) {
                if (g.currentBtn.type === 'battle') {
                    /**
                 * 获取所有的技能面板
                 */
                    let skill_panels = window._main.skill_panels
                    // 遍历技能面板
                    for (let i = 0; i < skill_panels.length; i++) {
                        let params = {
                            w: window._main.skill_panel_positions.w,
                            h: window._main.skill_panel_positions.h,
                            x: skill_panels[i].x,
                            y: skill_panels[i].y
                        }

                        // 如果在技能面板里
                        if (checkInRect(x, y, params)) {
                            resolve(skill_panels[i])
                            break
                        } else {
                            rejected && rejected(skill_panels[i])
                        }
                    }
                }
            }

            /**
             * 亚比holder的回调函数
             */
            function bindCheckInYabiHolderRectCB(x, y, resolve = null, rejected = null) {
                if (g.currentBtn.type === 'yabi') {
                    /**
                     * 获取所有的亚比holder
                     */
                    let buttonItem = g.currentBtn.buttonItem
                    // 遍历所有的亚比holder
                    for (let i = 0; i < buttonItem.length; i++) {
                        let params = {
                            w: window._main.pet_holder_positions.w,
                            h: window._main.pet_holder_positions.h,
                            x: buttonItem[i].x,
                            y: buttonItem[i].y
                        }

                        // 如果在所有的亚比holder里
                        if (checkInRect(x, y, params)) {
                            resolve(buttonItem[i])
                        } else {
                            rejected && rejected(buttonItem[i])
                        }
                    }
                }
            }

            /**
             * 公共按钮的回调函数
             */
            function bindCheckInCommonBtnRectCB(x, y, resolve = null, rejected = null) {
                if (g.currentBtn.type === 'escape') {
                    /*
                     * 获取所有的按钮
                     */
                    let buttonItem = g.currentBtn.buttonItem
                    let comfirmBtns = buttonItem.comfirmBtns

                    for (let [index, item] of Object.entries(comfirmBtns)) {
                        let type = item.type
                        let params = {
                            w: allImg.commonBtn[type].w,
                            h: allImg.commonBtn[type].h,
                            x: item.x,
                            y: item.y
                        }


                        if (checkInRect(x, y, params)) {
                            g.currentBtn.cursorLock = true
                            if (g.currentBtn.cursorLock) {
                                canvas.style.cursor = 'pointer'
                            }
                            resolve(item)
                        } else {
                            g.currentBtn.cursorLock = false
                            if (g.currentBtn.cursorLock) {
                                canvas.style.cursor = 'default'
                            }
                            rejected && rejected(item)
                        }
                    }
                }
            }

            /**
             * 出战按钮的回调函数
             * 如果点击了 resolve
             * 如果没点击 rejected
             */
            function bindCheckInPlayableBtnRectCB(x, y, resolve = null, rejected = null) {
                if (g.currentBtn.type === 'yabi') {
                    /**
                     * 获取所有的亚比
                     */
                    let buttonItem = g.currentBtn.buttonItem

                    for (let i = 0; i < buttonItem.length; i++) {
                        let playableBtn = buttonItem[i].yabiBar.playableBtn

                        // 规定是出战亚比的出战按钮
                        if (buttonItem[i].pet.isPlayable) {

                            let params = {
                                w: allImg.buttons['yabi'].yabiBar.w,
                                h: allImg.buttons['yabi'].yabiBar.h,
                                x: playableBtn.x,
                                y: playableBtn.y
                            }

                            if (checkInRect(x, y, params)) {
                                resolve(buttonItem[i])
                            } else {
                                rejected && rejected(buttonItem[i])
                            }
                        }
                    }
                }
            }

            /**
             * 碰撞检测
             * 技能面板的回调函数
             * 如果点击了 resolve
             * 如果没点击 rejected
             */
            // function bindCheckInYabiSkillPanelRectCB(x, y, resolve = null, rejected = null) {
            //     if (g.currentBtn.type === 'yabi') {
            //         /**
            //          * 获取所有的亚比
            //          */
            //         // 寻找当前点击的亚比是谁
            //         let index = g.currentYabiClickedIndex
            //         let buttonItem = _main.buttons[3].buttonItem[index]
            //         let skill = buttonItem.pet.skill

            //         for (let i = 0; i < skill.length; i++) {
            //             let h = allImg.buttons['yabi'].skillPanel.h
            //             let offsetY = i * h
            //             if (i === 2) {
            //                 offsetY++
            //             }

            //             let params = {
            //                 w: allImg.buttons['yabi'].skillPanel.w,
            //                 h: allImg.buttons['yabi'].skillPanel.h,
            //                 x: buttonItem.yabiBar.skillPanel.x,
            //                 y: buttonItem.yabiBar.skillPanel.y + offsetY
            //             }

            //             if (checkInRect(x, y, params)) {
            //                 resolve(skill[i])
            //                 break  要加跳出循环，要不然后面的rejected会重复执行
            //             } else {
            //                 rejected(skill[i])
            //             }
            //         }
            //     }
            // }

            /**
             * 碰撞检测
             * 技能面板的回调函数
             * 如果点击了 resolve
             * 如果没点击 rejected
             * 一次点击只会触发一次 resolve（命中某个技能）或一次 rejected（未命中任何技能），且通过循环统一处理所有技能区域，避免重复代码和逻辑冲突
             */
            function bindCheckInYabiSkillPanelRectCB(x, y, resolve = null, rejected = null) {
                if (g.currentBtn.type !== 'yabi') return; // 非目标类型直接返回

                let index = g.currentYabiClickedIndex;
                let buttonItem = _main.buttons[3].buttonItem[index];
                let skill = buttonItem.pet.skill;
                let h = allImg.buttons['yabi'].skillPanel.h;
                let panelX = buttonItem.yabiBar.skillPanel.x;
                let panelY = buttonItem.yabiBar.skillPanel.y;
                let hit = false; // 标记是否命中任何区域

                // 循环检测所有技能区域
                for (let i = 0; i < skill.length; i++) {
                    let offsetY = i * h;
                    if (i === 2) {
                        offsetY++; // 处理第三个区域的偏移
                    }
                    let params = {
                        w: allImg.buttons['yabi'].skillPanel.w,
                        h: h,
                        x: panelX,
                        y: panelY + offsetY
                    };
                    if (checkInRect(x, y, params)) {
                        resolve?.(skill[i]); // 命中则调用resolve并标记
                        hit = true;
                        break; // 命中后跳出循环，避免重复处理
                    }
                }

                // 所有区域都未命中时，调用一次rejected
                if (!hit) {
                    rejected?.(); // 或传递null表示无命中
                }
            }

            /**
             * 道具的回调函数
             */
            function bindCheckInPropsRectCB(x, y, resolve = null, rejected = null) {
                if (g.currentBtn.type === 'props' || g.currentBtn.type === 'capture') {

                    let index
                    if (g.currentBtn.type === 'props') {
                        index = 0
                    } else {
                        index = 1
                    }
                    /**
                     * 获取所有格子
                     */
                    let gridPosition = _main.buttons[index].gridPosition
                    // 所有道具
                    let buttonItem = _main.buttons[index].buttonItem
                    // 标记是否有任何一个区域包含鼠标
                    let isInAnyRect = false;
                    for (let [index, g] of gridPosition.entries()) {
                        let params = {
                            w: _main.button_item_info.grid_info.w,
                            h: _main.button_item_info.grid_info.h,
                            x: g.x,               // 一共2列
                            y: g.y
                        }
                        if (checkInRect(x, y, params)) {
                            resolve && resolve(buttonItem[index])
                            break;
                        } else {
                            rejected && rejected(buttonItem[index])
                        }
                    }
                }
            }

            /**
             * 道具的矩形
             * x 985 y 218 x 1059 y 351
             */
            // function bindCheckInPorpsRect(x, y) {
            //     return x >= 985 && x <= 1048 && y >= 218 && y <= 281
            // }

            const canvas = g.canvas

            /**
             * 悬停事件
             */
            canvas.addEventListener('mousemove', (e) => {

                // 判断出战动画是否做完
                if (!_main.isFightMovieDoIt) return

                // 如果游戏结束了
                if (g.isFightOver) return

                const { x, y } = g.getCanvasPosition(e)

                let isPorpsPointer = false
                let isSkillPointer = false
                let isHolderPointer = false
                let isPlayerablePointer = false
                let isPorpsItemPointer = false

                // 消息面板的
                g.msgBox.handleMouseMove(x, y)

                // 技能面板
                bindCheckInRectCB(x, y, (skill_panels) => {
                    if (!skill_panels.disabled) return

                    skill_panels.changeStatus(skill_panels.stateObj.HOVER)
                    isPlayerablePointer = false
                    isHolderPointer = false
                    isPorpsPointer = false
                    isSkillPointer = true

                    if (isSkillPointer && !isPorpsPointer && !isHolderPointer && !isPlayerablePointer) {
                        canvas.style.cursor = 'pointer'
                    }

                    // 唤起提示框
                    let titleType = skill_panels.type === 'attributes' ? '属性攻击' : skill_panels.attackType === 'physical' ? '普通攻击' : '特殊攻击'
                    let title = `${skill_panels.name}(${titleType})`
                    let content = skill_panels.description

                    g.tipViewParams = {
                        isOpen: true,
                        title,
                        content,
                        x: x - 110,
                        y: y + 5
                    }
                }, (skill_panels) => {
                    if (skill_panels.disabled) {
                        skill_panels.changeStatus(skill_panels.stateObj.UP)
                    } else {
                        skill_panels.changeStatus(skill_panels.stateObj.GRAY)
                    }

                    if (!isSkillPointer && !isPorpsPointer && !isHolderPointer && !isPlayerablePointer) {
                        canvas.style.cursor = 'default'
                        isSkillPointer == false
                    }

                    // 防止空指针异常
                    if (g.tipViewParams) {
                        g.tipViewParams.isOpen = false
                    }
                })

                // 上面道具按钮
                bindCheckInCircleCB(x, y, (buttons) => {
                    if (g.currentBtn.type === 'escape') return

                    // if (_main.pets[0].currentSkill || buttons.status === 'down') return
                    if (buttons.status === 'down') return

                    buttons.changeStatus('hover')

                    isPorpsItemPointer = false
                    isPlayerablePointer = false
                    isHolderPointer = false
                    isSkillPointer = false
                    isPorpsPointer = true

                    if (isPorpsPointer && !isSkillPointer && !isHolderPointer && !isPlayerablePointer && !isPorpsItemPointer) {
                        canvas.style.cursor = 'pointer'
                    }

                }, (buttons) => {
                    // if (buttons.isClick) return
                    // 没选技能就弹起
                    // if (!g.currentSkill && !g.currentBtn) {
                    //     // buttons.changeStatus('up')
                    //     buttons.type === 'battle' ? buttons.changeStatus('down') : buttons.changeStatus('up');
                    // } else  {
                    //     g.currentBtn.changeStatus('down')
                    //     buttons.changeStatus('up')
                    // }

                    // 当前按钮状态不变 
                    if (buttons === g.currentBtn) {
                        return
                    }
                    if (!isSkillPointer && !isPorpsPointer && !isHolderPointer & !isPlayerablePointer && !isPorpsItemPointer) {
                        canvas.style.cursor = 'default'
                        isPorpsPointer = false
                    }
                    buttons.changeStatus('up')
                })

                // 换宠面板holder的move事件
                bindCheckInYabiHolderRectCB(x, y, (buttonItem) => {
                    isHolderPointer = true
                    isPlayerablePointer = false
                    isSkillPointer = false
                    isPorpsPointer = false
                    if (isHolderPointer && !isSkillPointer && !isPorpsPointer && !isPlayerablePointer) {
                        canvas.style.cursor = 'pointer'
                    }
                    // buttons.changeStatus('down')
                }, (buttons) => {
                    if (!isSkillPointer && !isPorpsPointer && !isHolderPointer && !isPlayerablePointer) {
                        canvas.style.cursor = 'default'
                        isHolderPointer = false
                    }
                    // buttons.isClick ? buttons.changeStatus('down') : buttons.changeStatus('up')
                })

                // 出战按钮的move事件
                bindCheckInPlayableBtnRectCB(x, y, (buttonItem) => {

                    isHolderPointer = false
                    isPlayerablePointer = true
                    isSkillPointer = false
                    isPorpsPointer = false
                    if (isPlayerablePointer && !isSkillPointer && !isPorpsPointer && !isHolderPointer) {
                        canvas.style.cursor = 'pointer'
                    }
                    if (!_main.pets[0].isDel) {
                        buttonItem.yabiBar.playableBtn.currentStatus = 'hover'
                    }
                }, (buttonItem) => {
                    if (!isSkillPointer && !isHolderPointer && !isSkillPointer && !isPorpsPointer) {
                        canvas.style.cursor = 'default'
                        isPlayerablePointer = false
                    }
                    if (!_main.pets[0].isDel) {
                        buttonItem.yabiBar.playableBtn.currentStatus = 'up'
                    }
                })

                // 道具里面的内容 x 985 y 280 x 1059 y 351
                // ctx.drawImage(propsImages[2], 990.25, 219)
                // ctx.drawImage(propsImages[0], 1060.25, 229)   // pp 
                // ctx.drawImage(propsImages[4], 990.25, 290)
                // ctx.drawImage(propsImages[8], 1063.25, 290)

                // 道具的item的互调，体力糖、pp值,将鼠标变成手势
                bindCheckInPropsRectCB(x, y, (buttonItem) => {
                    isPorpsItemPointer = true
                    isPorpsPointer = false
                    if (isPorpsItemPointer && !isPorpsPointer) {
                        canvas.style.cursor = 'pointer'
                    }
                }, (buttonItem) => {
                    if (isPorpsItemPointer && !isPorpsPointer) {
                        canvas.style.cursor = 'default'
                        isPorpsItemPointer = false
                    }
                })

                // if (bindCheckInPorpsRect(x, y)) {
                //     canvas.style.cursor = 'pointer'
                // } else {
                //     canvas.style.cursor = 'default' 
                // }

                /**
                 * 获取所有buttons
                 */
                // let buttons = window._main.buttons
                // // 进入道具按钮
                // for (let i = 0; i < 5; i++) {
                //     // 碰撞检测
                //     // if (x > buttons[i].x && x < buttons[i].x + buttons[i].d
                //     //     && y > buttons[i].y && y < buttons[i].y + buttons[i].d
                //     // ) {
                //     //     buttons[i].changeStatus('hover')
                //     // } else {
                //     //     buttons[i].changeStatus('up')
                //     // }
                //     if (checkInCircle(x, y, buttons[i])) {
                //         buttons[i].changeStatus('hover')
                //     } else {
                //         buttons[i].changeStatus('up')
                //     }
                // }

                // 换宠面板的技能提示框
                // 1. 碰撞检测在技能面板上
                bindCheckInYabiSkillPanelRectCB(x, y, (skill) => {
                    let titleType = skill.type === 'attributes' ? '属性攻击' : skill.attackType === 'physical' ? '普通攻击' : '特殊攻击'
                    let title = `${skill.name}(${titleType})`
                    let content = skill.description

                    g.tipViewParams = {
                        isOpen: true,
                        title,
                        content,
                        x: x - 55,
                        y: y + 10
                    }

                    // skill.isTipsViewOpen = true
                    // g.tipViewParams = skill
                }, (skill) => {
                    // skill.isTipsViewOpen = false
                    // g.tipViewParams = skill
                    if (g.tipViewParams) {
                        g.tipViewParams.isOpen = false
                    }
                })

                // 确定 / 取消的move事件
                bindCheckInCommonBtnRectCB(x, y, (btn) => {
                    btn.changeStatus('hover')
                }, (btn) => {
                    btn.changeStatus('up')
                })
            })

            // 处理按钮点击事件
            function handleButtonClick(btn) {
                // const pet = _main.pets[0]
                const boss = _main.boss[0]

                // 当前对象是按钮的，证明已经使用了技能
                // g.currentSkill = btn

                // 记录当前被点击的按钮
                g.currentBtn = btn

                // canvas.style.cursor = 'default'
                switch (btn.type) {
                    case 'yabi':
                        // 切换换宠面板
                        // boss.changeAnimation('entrance')
                        // _main.pets[0].changeYabi(1)
                        // _main.pets[0].currentSkill = btn
                        // alert(_main.boss[0].currentAttackYabi)
                        // 因为切宠之后之前的回调就没了
                        // callback()
                        // 重新设置攻击对象
                        // _main.pets[0].currentAttackYabi = _main.boss[0]
                        // // 换宠就是选了技能了
                        // _main.pets[0].isSelectSkill = true

                        // 关键
                        // g.currentSkill = btn
                        // _main.pets[0].currentSkill = btn
                        // g.currentBtn = _main.buttons[2]
                        break
                }
            }

            // 处理技能面板的点击事件
            function handleSkillPanelClick(skill_panels) {
                const pet = _main.pets[0]
                const boss = _main.boss[0]

                // const boss = _main.boss[0]
                // 关闭倒计时
                // g.isPauseFightCountDown = true

                if (pet.isDel || !skill_panels.disabled) return

                // g.currentAttackYabied = pet.currentAttackYabi

                // 设置当前被攻击的对象，可扩展
                pet.currentAttackYabi = _main.boss[0]

                // 设置技能的触发对象
                skill_panels.triggerPet = pet

                pet.currentSkill = skill_panels

                // 文字到最底部
                // g.msgBox.scrollToDown()

                // 获取索引
                const num = skill_panels.skillKey[5]

                // 获取技能索引
                let index = skill_panels.skillKey.replace('skill', '')
                // alert(JSON.stringify(pet.skill))

                // PP值-1
                // 前提是有pp和可以行动
                // 临界
                if (pet.currentSkill.currentPP !== 0 && pet.currentIsAct) {
                    // alert(skill_panels.currentPP)
                    // skill_panels.currentPP -= 1
                    _main.skill_panels[index - 1].currentPP -= 1
                    _main.petPkg[pet.index].skill[index - 1].currentPP = _main.skill_panels[index - 1].currentPP
                }

                if (pet.currentSkill.currentPP === 0) {
                    // 要修改内存的数据才可以
                    _main.skill_panels[index - 1].disabled = false
                    // 然后变成灰色
                    _main.skill_panels[index - 1].changeStatus(skill_panels.stateObj.GRAY)
                    // 要修改内存的数据才可以
                    _main.petPkg[pet.index].skill[index - 1].disabled = false
                    // 然后变成灰色 - 换宠的时候
                    _main.petPkg[pet.index].skill[index - 1].changeStatus(skill_panels.stateObj.GRAY)
                }

                // 初始化技能动画 skill_panels.skillKey:type类型
                pet.currentSkill.animation = Animation.initSkillAn("pets", num)

                // 开启动画
                // switch (skill_panels.type) {
                //     case 'attack':
                //         pet.changeAnimation('attack')
                //         // boss.changeAnimation('attack')
                //         break
                //     case 'attributes':
                //         pet.changeAnimation('attributes')
                //         // boss.changeAnimation('attributes')
                //         break
                // }
            }

            // 处理确定 / 取消的点击事件
            function handleCommonBtnClick(btn) {
                switch (btn.type) {
                    case 'certain':
                        // 关闭倒计时
                        g.isPauseFightCountDown = true
                        // 亚比阵亡
                        _main.pets[0].isDel = true
                        // 开启逃跑动画
                        g.fightAn['escapeAn'].isDoSkillAn = true
                        g.isEscape = true
                        break
                    case 'cancel':
                        break
                }
                // 回到战斗按钮即可
                _main.buttons[4].changeStatus('up')
                g.currentBtn = _main.buttons[2]
                g.currentBtn.changeStatus('down')

                // 让战斗技能界面消失
                if (btn.type === 'certain') {
                    // 游戏结束
                    g.currentBtn = null
                }
            }

            // 处理亚比holder点击事件
            function handleYabiHolderClick(buttonItem) {
                // 不要重复点
                // if (buttonItem.pet === _main.pets[0]) return
                // 如果亚比阵亡则无效
                if (buttonItem.pet.isDel) return

                // 方法二：设置阵亡的亚比为灰色
                // if (_main.petPkg[_main.pets[0].index].isDel) {
                //     // 将上一个阵亡的holder设置为灰色
                //     // 1比1还原逻辑
                //     _main.buttons[3].buttonItem[_main.pets[0].index].currentStatus = 'gray'
                // }

                // if (true) {
                //     // 将上一个阵亡的holder设置为灰色
                //     // 1比1还原逻辑
                //     _main.buttons[3].buttonItem[_main.pets[0].index].currentStatus = 'gray'
                // }
                buttonItem.switchHolderToDown()

                // let items = _main.buttons[3].buttonItem
                // for (let item of items) {
                //     item.pet.isPlayable = false
                // }
                // buttonItem.pet.isPlayable = true

                // buttonItem.switchHolderToDown()
                // _main.petPkg[_main.pets[0].index].isPlayable = false
                // // 1. 重新设置首宠
                // _main.pets[0] = _main.petPkg[buttonItem.pet.index]
                // // 设置首宠
                // _main.petPkg[buttonItem.pet.index].isPlayable = true
                // // 2. 重新设置攻击对象
                // _main.boss[0].currentAttackYabi = _main.pets[0]
                // _main.pets[0].currentAttackYabi = _main.boss[0]
                // _main.pets[0].currentSkill = 'yabi'
                // g.currentSkill = 'yabi'
            }

            // 处理出战按钮点击事件
            function handleYabiPlayableClick(buttonItem) {
                let playableBtn = buttonItem.yabiBar.playableBtn

                // 1. 判断BOSS的出战动画是否做完，包含途中的动画
                if (_main.boss[0].currentFightMovieStatus) return

                // 如果是灰色不能点击
                if (playableBtn.currentStatus === 'gray') {
                    return
                }
                // 开始换宠动画
                // 换宠代码
                _main.isSwitchPetAnDoIt = false
                _main.isSwitchPetOver = false

                // _main.isShowAnDoIt = false

                // playableBtn.currentStatus = 'down'

                // 不是首宠
                // _main.petPkg[_main.pets[0].index].isPlayable = false
                // 1. 重新设置首宠
                // _main.pets[0] = _main.petPkg[buttonItem.pet.index]
                // // 设置首宠
                // // _main.petPkg[buttonItem.pet.index].isPlayable = true
                // // _main.pets[0].isPlayable = true
                // // 2. 重新设置攻击对象
                // _main.boss[0].currentAttackYabi = _main.pets[0]
                // _main.pets[0].currentAttackYabi = _main.boss[0]

                // // 当前技能选好，换宠
                // // _main.pets[0].currentSkill = 'yabi'
                // // g.currentSkill = 'yabi'

                // // 更换技能面板
                // _main.skill_panels = _main.pets[0].skill

                // // 3.按钮回到战斗面板
                // g.currentBtn = _main.buttons[2]
            }


            canvas.addEventListener('click', (e) => {
                // 如果没到自己回合则不执行任何事件
                // 改成选了技能就返回
                if (_main.pets[0].currentSkill) return

                // 1. 判断BOSS的出战动画是否做完，包含途中的动画
                if (_main.boss[0].currentFightMovieStatus) return

                const { x, y } = g.getCanvasPosition(e)

                // bindCheckInCircleCB(x, y, (buttons) => {
                //     buttons.isClick = true
                //     buttons.changeStatus('down')
                //     buttons.currentObjClicked = buttons
                //     // 处理对应的点击事件
                //     handleButtonClick(buttons.type)
                // }, (buttons) => {
                //     buttons.changeStatus('up')
                // })
                // 技能面板
                // 技能面板 - 只处理点击后的业务逻辑（如释放技能）
                // 判断按钮是否被点击
                // alert(g.currentBtn.type)
                // 当按钮是战斗的时候才能释放技能
                if (g.currentBtn.type === 'battle') {
                    bindCheckInRectCB(x, y, (skill_panels) => {
                        if (skill_panels.isClick) {
                            // 使用技能
                            handleSkillPanelClick(skill_panels)
                        }
                    });
                }

                // // 出战按钮的up事件
                // bindCheckInPlayableBtnRectCB(x, y, (buttonItem) => {
                //     alert(1)
                //     buttonItem.yabiBar.playableBtn.currentStatus = 'hover'
                // })
            })

            canvas.addEventListener('mousedown', (e) => {
                // 如果没到自己回合则不执行任何事件
                if (_main.pets[0].currentSkill) return

                // 1. 判断BOSS的出战动画是否做完，包含途中的动画
                if (_main.boss[0].currentFightMovieStatus) return

                const { x, y } = g.getCanvasPosition(e)
                bindCheckInCircleCB(x, y, (buttons) => {
                    if (buttons.status === 'down') return
                    if (g.currentBtn.type === 'escape') return

                    window._main.buttons.forEach(item => {
                        item.changeStatus('up')
                    })
                    buttons.changeStatus('down')
                    buttons.isClick = true


                    // canvas.style.cursor = 'pointer'
                    // 处理对应的点击事件
                    handleButtonClick(buttons)
                    // buttons.changeStatus('down')
                }, (buttons) => {
                    // canvas.style.cursor = 'default'
                    // buttons.isClick ? buttons.changeStatus('down') : buttons.changeStatus('up')
                })

                bindCheckInRectCB(x, y, (skill_panels) => {
                    if (skill_panels.disabled) {
                        skill_panels.isClick = true
                        skill_panels.changeStatus(skill_panels.stateObj.DOWN)
                    }
                }, (skill_panels) => {
                    if (skill_panels.disabled) {
                        skill_panels.changeStatus(skill_panels.stateObj.UP)
                    } else {
                        skill_panels.changeStatus(skill_panels.stateObj.GRAY)
                    }
                })
                // alert(rect.left)

                // 道具的item的互调，体力糖、pp值,血条回血
                bindCheckInPropsRectCB(x, y, (item) => {
                    // alert(_main.petPkg[_main.pets[0].index].skill[index].currentPP)
                    // switch (item.itemType) {
                    //     case ButtonItem.HP_TYPE:
                    //         // 如果是体力糖
                    //         // 前提是不要满血
                    //         // 开始做回血数字动画
                    //         // if (_main.pets[0].attri.life !== _main.pets[0].currentLife) {
                    //         //     let fightNumObj = {
                    //         //         type: 'addHp',
                    //         //         numSpacing: 25,
                    //         //         isDoNumAn: true,
                    //         //         offsetY: 0,
                    //         //         x: 728,
                    //         //         y: 445
                    //         //     }

                    //         //     // 存储到变量当中
                    //         //     item.fightNumObj = fightNumObj
                    //             // _main.pets[0].currentLife += item.val
                    //             // fightNumObj.value = item.val
                    //             // g.fightNumObj['pets'] = fightNumObj
                    //             // g.addFightNumAnim('pets', fightNumObj)
                    //             // g.fightNumList.push(fightNumObj)
                    //         }
                    //         break
                    //     case ButtonItem.PP_TYPE:
                    //         // let petIndex = _main.pets[0].index
                    //         // 如果是PP糖
                    //         // 所有技能的pp都加一遍
                    //         // _main.skill_panels.forEach((skillItem, index) => {
                    //         //     skillItem.currentPP += item.val
                    //         //     // 最大不能超过总数
                    //         //     skillItem.currentPP = Math.min(skillItem.pp, skillItem.currentPP)

                    //         //     // 将背包的也修改
                    //         //     _main.petPkg[petIndex].skill[index].currentPP = skillItem.currentPP

                    //         //     // 如果技能pp不为0，那么状态恢复原样
                    //         //     if (skillItem.currentPP !== 0) {
                    //         //         _main.skill_panels[index].disabled = true
                    //         //         _main.skill_panels[index].changeStatus(skillItem.stateObj.UP)
                    //         //         // 修复换宠的
                    //         //         _main.petPkg[petIndex].skill[index].disabled = true
                    //         //         _main.petPkg[petIndex].skill[index].changeStatus(skillItem.stateObj.UP)
                    //         //     }
                    //         // })

                    //     // g.fightNumObj.type = ButtonItem.PP_TYPE

                    //     // 捕捉按钮 - 亚比球
                    //     case ButtonItem.YABIAL_STR_TYPE:
                    //         // let random = Math.random()
                    //         // // 20%的成功率
                    //         // // let captureRam = 0.1

                    //         // // // 成功率会随着对面的hp降低而升高
                    //         // // let loseLife = _main.boss[0].attri.life - _main.boss[0].currentLife
                    //         // // // 每10%就提升10%的成功率
                    //         // // let oneVal = loseLife / (_main.boss[0].attri.life / 10)
                    //         // // let finalCaptureRam = oneVal * 0.05 + captureRam

                    //         // let finalCaptureRate = item.catchRate + _main.buttons[1].catchRate
                    //         // if (random <= finalCaptureRate) {
                    //         //     item.isCatchDone = true
                    //         // } else {
                    //         //     item.isCatchDone = false
                    //         // }
                    //         break
                    // }

                    // // 回血
                    // // if (_main.pets[0].attri.life === _main.pets[0].currentLife) {
                    // //     // 满血的逻辑
                    // //     // 做动画
                    // //     // 开始做技能动画
                    // //     item.isDoSkillAn = true

                    // //     // 前提是体力糖
                    // //     // 开始做回血数字动画
                    // //     let fightNumObj = {
                    // //         type: 'addHp',
                    // //         numSpacing: 25,
                    // //         isDoNumAn: true,
                    // //         offsetY: 0,
                    // //         x: 728,
                    // //         y: 445
                    // //     }
                    // //     _main.pets[0].currentLife += item.val
                    // //     fightNumObj.value = item.val
                    // //     g.fightNumObj = fightNumObj

                    // //     // fightNumObj.value = item.val
                    // //     // g.fightNumObj = fightNumObj
                    // // } else {
                    // //     // 做动画
                    // //     // 开始做技能动画
                    // //     item.isDoSkillAn = true
                    // //     // let fightNumObj = {
                    // //     //     type: 'normal',
                    // //     //     numSpacing: 25,
                    // //     //     isDoNumAn: true,
                    // //     //     offsetY: 0,
                    // //     //     x: 728,
                    // //     //     y: 395
                    // //     // }
                    // //     // 开始做回血数字动画
                    // //     let fightNumObj = {
                    // //         type: 'addHp',
                    // //         numSpacing: 25,
                    // //         isDoNumAn: true,                                         // 伤害、加血、暴击数字的显示与隐藏  
                    // //         offsetY: 0,
                    // //         x: 728,
                    // //         y: 445
                    // //     }

                    // //     _main.pets[0].currentLife += item.val
                    // //     fightNumObj.value = item.val
                    // //     g.fightNumObj = fightNumObj
                    // // }

                    // // 避免血超标
                    // if (g.currentBtn.type === 'props') {
                    //     if (_main.pets[0].currentLife > _main.pets[0].attri.life) {
                    //         _main.pets[0].currentLife = _main.pets[0].attri.life
                    //     } else if (_main.pets[0].currentLife < 0) {
                    //         _main.pets[0].currentLife = 0
                    //     }
                    // }

                    item.handleProps(g)
                    // 回合结束,回到战斗界面
                    g.currentBtn.changeStatus('up')
                    // alert(JSON.stringify(g.currentSkill))
                    _main.isPlayerTurn = true
                    _main.pets[0].currentSkill = item
                    _main.pets[0].currentSkill.isDoSkillAn = true
                    g.currentBtn = _main.buttons[2]
                    g.currentBtn.changeStatus('down')
                })

                // 亚比的holder点击事件
                bindCheckInYabiHolderRectCB(x, y, (buttonItem) => {
                    buttonItem.isClick = true

                    // 处理对应的点击事件
                    handleYabiHolderClick(buttonItem)
                    // buttons.changeStatus('down')
                }, (buttons) => {
                    // buttons.isClick ? buttons.changeStatus('down') : buttons.changeStatus('up')
                })

                // 出战按钮的点击事件
                bindCheckInPlayableBtnRectCB(x, y, (buttonItem) => {
                    // 设置按下动画
                    if (!_main.pets[0].isDel) {
                        buttonItem.yabiBar.playableBtn.currentStatus = 'down'
                    }
                })

                // 确定 / 取消的点击事件
                bindCheckInCommonBtnRectCB(x, y, (btn) => {
                    // 触发点击事件
                    // 处理对应的点击事件
                    handleCommonBtnClick(btn)
                    btn.changeStatus('down')
                }, (btn) => {

                })

            })

            // 抬起
            canvas.addEventListener('mouseup', (e) => {
                // 如果没到自己回合则不执行任何事件
                // if (_main.pets[0].currentSkill) return

                const { x, y } = g.getCanvasPosition(e)

                // 出战按钮的up事件
                bindCheckInPlayableBtnRectCB(x, y, (buttonItem) => {
                    if (buttonItem.pet.name !== _main.pets[0].name) {
                        // 处理对应的点击事件
                        handleYabiPlayableClick(buttonItem)
                    }
                    if (!_main.pets[0].isDel) {
                        buttonItem.yabiBar.playableBtn.currentStatus = 'hover'
                    }
                })

                // 技能面板
                bindCheckInRectCB(x, y, (skill_panels) => {
                    if (!skill_panels.disabled) return
                    skill_panels.changeStatus(skill_panels.stateObj.HOVER)
                    // alert(skill_panels.currentState)
                })

                // 确定 / 取消的up事件
                bindCheckInCommonBtnRectCB(x, y, (btn) => {
                    btn.changeStatus('hover')
                }, (btn) => {

                })

                // alert(rect.left)
            })

            // 滚动事件
            canvas.addEventListener('wheel', (e) => {
                e.preventDefault(); // 阻止页面滚动
                // deltaY：正=向下滚，负=向上滚
                g.msgBox.updateScrollTop(g)
                g.msgBox.handleMouseWheel(e.deltaY)
            });

        });

        // setTimeout(() => {
        //     document.querySelector(".audio").src = "./images/music/uraniwani.mp3"
        //     setTimeout(() => {
        //         let audio = document.createElement("audio")
        //         audio.src = "./images/music/awooga.mp3"
        //         audio.classList.add("awooga")
        //         audio.autoplay = true
        //         document.body.appendChild(audio)
        //     }, 10000)
        // }, 5000)
    }
}