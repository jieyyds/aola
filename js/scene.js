/**
 * 动画对象
 */
class Animation {
    constructor(action, fps = 2, type = 'common', anType) {
        let a = {
            type: type || 'common',                            // 动画类型（小怪，boss等等）
            anType: anType,                                    // 动画类型，比如 fightAnimation
            // kind: role.kind,                                // 小怪或boss类别（神武月、蝙蝠怪）
            index: _main.currentPetsIndex,                     // 当前第几只亚比
            action: action || null,                            // 根据传入动作生成不同动画对象数组
            images: [],                                        // 当前引入角色图片对象数组
            img: null,                                         // 当前显示角色图片
            imgIdx: 0,                                         // 当前角色图片序列号
            stages: [],                                        // 动画的移动动画
            isDoSkillAn: false,                                // 控制动画是否运行
            anLock: true,                                      // 一次动画锁，就执行一次
            anMidCallback: null,                               // 动画执行某一帧后的回调
            animationCallback: null,                           // 动画完成后的回调
            isNeedRepeate: false,                              // 是否需要重复执行
            count: 0,                                          // 计数器，控制动画运行
            fps: fps || 2,                                     // 角色动画运行速度系数，值越小，速度越快
            x: null,
            y: null
        }
        Object.assign(this, a)
    }
    // 创建，并初始化当前对象
    static new(type, action, fps, anType) {
        let a = new this(type, action, fps, anType)
        a.create()
        return a
    }
    static initSkillAn(type, num) {
        let skillAn = new this(null, 2, type)
        let index = skillAn.index
        if (skillAn.type === 'boss') {
            index = 0
        }

        for (let i = 1; i <= allImg[skillAn.type][index].skill_animation["skill" + num].len; i++) {
            let idx = i,
                path = allImg[skillAn.type][index].skill_animation["skill" + num].path
            // 依次添加动画序列
            skillAn.images.push(imageFromPath(path.replace(/\*/, idx)))
            skillAn.x = allImg[skillAn.type][index].skill_animation["skill" + num].x
            skillAn.y = allImg[skillAn.type][index].skill_animation["skill" + num].y
        }
        return skillAn
    }

    /**
     * 为角色不同动作创造动画序列
     */
    create() {
        let self = this,
            // kind = self.kind,    // boss种类
            index = self.index
        // console.log('self', self);
        // console.log('self.type', self.type);
        // console.log('allImg', allImg);
        // console.log('self.kind', self.kind);
        // console.log('self.action', self.action);
        // console.log('[self.index]', index);
        // console.log('allImg[self.type][self.index]', allImg[self.type][index]);

        // 如果类型是boss，那就是一只亚比
        if (self.type === 'boss') {
            index = 0
        }

        switch (self.type) {
            case 'pets':
            case 'boss':
                let actionList = allImg[self.type][index][self.anType][self.action]
                // alert(index)
                // alert(JSON.stringify(allImg[self.type][index]))
                // alert(JSON.stringify(allImg[self.type][index][self.anType]))
                // alert(actionList.len)
                // alert(JSON.stringify(actionList))
                // 清空控制台
                // console.clear();
                for (let i = 1; i <= actionList.len; i++) {
                    // let idx = i < 10 ? '0' + i : i,
                    // let idx = i < 10 ? i : i,
                    let idx = i,
                        path = actionList.path
                    // 依次添加动画序列
                    self.images.push(imageFromPath(path.replace(/\*/, idx)))
                    // console.log(self.images);
                }
                break
            case 'common': {
                const path = allImg['common'][self.action].path
                const len = allImg['common'][self.action].len
                for (let i = 1; i <= len; i++) {
                    self.images[i] = imageFromPath(path.replace(/\*/, i))
                }
                self.x = allImg.common[self.action]?.x ?? 0;
                self.y = allImg.common[self.action]?.y ?? 0;
            }
        }
    }

    // 通用的绘画
    draw(ctx, isCloseAn = true, options = {}) {

        // 默认配置
        let config = {
            isDefault: true,
            framesCount: 1,
            ...options
        }
        let self = this,
            images = self.images,
            totalFrames = images.length  // 总帧数

        if (!self.isDoSkillAn) return

        // 用速度参数控制帧索引
        let index = Math.floor(self.imgIdx / self.fps);
        index = Math.max(1, Math.min(index, totalFrames - 1)); // 强制限制在有效范围

        if (config.isDefault) {
            // 默认的只控制最后一帧
            // 防止索引越界
            if (index === totalFrames - 1) {
                self.imgIdx = 0;  // 重置计数器
                // 停止动画效果
                if (isCloseAn) {
                    self.isDoSkillAn = false
                }
                // 执行回调
                self.animationCallback && self.animationCallback()
                self.animationCallback = null
            }
        } else {
            // 如果不传递帧数的话
            if (config.framesCount === 1) {
                return
            }

            // 可以控制某一帧
            // 防止索引越界
            if (index === config.framesCount) {
                // 执行回调
                self.anMidCallback && self.anMidCallback()
            }

            // 最后一帧
            if (index === totalFrames - 1) {
                self.imgIdx = 0;  // 重置计数器
                // 停止动画效果，默认是停止，只做一遍
                if (isCloseAn) {
                    self.isDoSkillAn = false
                }
                // 执行回调
                self.animationCallback && self.animationCallback()
                self.animationCallback = null
            }
        }

        ctx.drawImage(images[index], self.x, self.y);
        self.imgIdx += 1;
    }
}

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
class Status {
    constructor(obj) {
        let s = {
            petType: obj.petType,                      // 亚比类型，是boss还是亚比
            type: obj.type,                            // 异常类型
            rate: obj.rate,                            // 异常发生的概率
            effect: obj.effect,                        // 异常的效果
            currentTriggerTurnCount: null,             // 当前触发的回合数
            turnCount: obj.turnCount,                  // 异常的回合数
            overTurnCount: null,                       // 结束回合数
            isInvalid: false,                          // 异常是否失效
            x: obj.x,
            y: obj.y,
            an: null                                   // 对应的动画对象
        }
        // 挂载
        Object.assign(this, s)
    }

    static new(obj) {
        let s = new this(obj)
        s.init()
        return s
    }

    init() {
        let self = this
        // 初始化动画对象
        self.an = Animation.new(self.type, 2.1)
    }

    caleTurnCount() {
        let self = this
        self.currentTriggerTurnCount = _main.currentTurnCount
        self.overTurnCount = _main.currentTurnCount + self.turnCount
    }

    isInvalid() {
        // 如果回合过了，就是失效了
        if (_main.currentTurnCount >= this.overTurnCount) {
            this.isInvalid = true
        } else {
            this.isInvalid = false
        }
    }

    // 绘制status动画
    drawStatus(ctx, isCloseAn) {
        let self = this,
            an = self.an

        an.isDoSkillAn = true
        an.x = self.x
        an.y = self.y
        an.draw(ctx, isCloseAn)
    }
}

/**
 * 消息框类
 */
class MsgBox {
    constructor(g) {
        let msg = {
            width: 339.7,                                       // 宽
            height: 131,  // 131.15                             // 高
            images: null,                                       // 图片
            x: 839.4,                                           // x轴
            y: 547.75,                                          // y轴
            scrollTop: 0,                                       // 滚动条偏移量
            isHover: false,                                     // 鼠标是否悬浮
            totalContentHeight: 0,                              // 文本总高度
            minScrollTop: 0,                                    // 顶部超界1行
            maxScrollTop: 0,                                    // 滚动条最大量
            lineHeight: 0,                                      // 行高
            preStartLineIndex: 0,
            h: 0,
            padding: 0,                                        // 内边距
            msgContent: [],
            g: g
        }
        // 挂载
        Object.assign(this, msg)
    }

    static new(g) {
        let m = new this(g)
        m.init(g)
        return m
    }

    calcTotalContentHeight() {
        let curlineHeight = 0;
        this.cumulativeHeights = [];
        this.msgContent.forEach((line, index) => {
            const lineHeight = line.lineNum * this.h * 1.75;
            curlineHeight += lineHeight;
            this.cumulativeHeights.push(curlineHeight); // 记录到当前行的总高度
        });
        this.totalContentHeight = curlineHeight;
    }
    // 计算文本总高度和最大滚动量
    calcContentHeight() {
        if (!this.msgContent) return
        // 文本总高  文本个数 * 行高

        // 重新算行高
        this.calcTotalContentHeight()
        // 这里要重新算，因为每一小段的文字的行高都不一样
        // this.totalContentHeight = this.msgContent.length * this.lineHeight;
        const visibleTextHeight = this.height - 2 * this.padding;
        // 允许最大滚动高度
        this.maxScrollTop = Math.max(0, this.totalContentHeight - visibleTextHeight);  // 底部超界1行
    }

    updateScrollTop(g) {
        this.calcContentHeight();
    }

    // 自动滚到底部
    scrollToDown() {
        this.calcContentHeight()
        this.scrollTop = this.maxScrollTop;
    }

    // 滚动控制（delta：滚动步长，正=向下滚，负=向上滚）
    scroll(delta) {
        this.calcContentHeight()
        // 最大可滚动距离 = (总行数 - 可视行数) * 行高（没有超出时为0）
        this.scrollTop = Math.min(Math.max(0, this.scrollTop + delta), this.maxScrollTop);
    }

    init(g) {
        // 计算文本总高度和最大滚动量
        // this.calcContentHeight()

        // 侦听器，将msgContent数组变成Proxy代理对象
        // 当内容变化的时候重新计算文本总高度和最大滚动量
        // this.msgContent = watchArray(this.msgContent, {
        //     arrayMethod: (method, args, oldArr, newArr, type) => {
        //         // this.calcContentHeight()
        //         // console.log(`[${type}] 调用数组方法 ${method}，参数：${args}，变化：${JSON.stringify(oldArr)} → ${JSON.stringify(newArr)}`);
        //     },
        //     // delete: (prop, oldValue, type, target) => {
        //     //     // console.log(`[${type}] 数组 ${JSON.stringify(target)} 删除索引 ${prop}：${oldValue}`);
        //     // },
        //     // get: (prop, value, type, target) => { // watchedArr[0];
        //     //     // console.log(`[${type}] 读取数组 ${JSON.stringify(target)} 的 ${prop}：${value}`);
        //     // },
        //     // set: (prop, oldValue, newValue, type, target) => {  // watchedArr[1] = 25; 
        //     //     console.log(`[${type}] 数组 ${JSON.stringify(target)} 的 ${prop}：${oldValue} → ${newValue}`);
        //     // },
        // });
    }

    // 鼠标悬浮判断
    handleMouseMove(mouseX, mouseY) {
        this.isHover = (
            mouseX >= this.x && mouseX <= this.x + this.width &&
            mouseY >= this.y && mouseY <= this.y + this.height
        );
    }

    // 处理鼠标滚轮
    handleMouseWheel(deltaY) {
        if (!this.isHover) return;
        const scrollStep = 2; // 每次滚动0.8行高
        this.scroll(deltaY > 0 ? scrollStep : -scrollStep);
    }

    // 计算滚动位置对应的起始行索引
    // getStartLineIndex() {
    //     if (!this.cumulativeHeights || this.cumulativeHeights.length === 0) return 0;

    //     const scrollTop = Math.max(0, Math.min(this.scrollTop, this.maxScrollTop));
    //     let startLineIndex = 0;

    //     // 遍历累计高度，找到第一个超过scrollTop的行索引
    //     for (let i = 0; i < this.cumulativeHeights.length; i++) {
    //         if (this.cumulativeHeights[i] > scrollTop) {
    //             startLineIndex = i;
    //             break;
    //         }
    //         // 如果最后一行仍小于等于scrollTop，说明滚动到最底部
    //         if (i === this.cumulativeHeights.length - 1) {
    //             startLineIndex = this.cumulativeHeights.length;
    //         }
    //     }
    //     return startLineIndex;
    // }

    getStartLineIndex() {
        if (!this.cumulativeHeights || this.cumulativeHeights.length === 0) return 0;

        const scrollTop = Math.max(0, Math.min(this.scrollTop, this.maxScrollTop));
        let startLineIndex = 0;

        // 遍历累计高度，找到「滚动位置落在当前行区间」的索引
        for (let i = 0; i < this.cumulativeHeights.length; i++) {
            const prevHeight = i === 0 ? 0 : this.cumulativeHeights[i - 1];
            if (scrollTop >= prevHeight && scrollTop < this.cumulativeHeights[i]) {
                startLineIndex = i;
                break;
            }
            // 滚动到最底部（超过所有行总高度）
            if (i === this.cumulativeHeights.length - 1 && scrollTop >= this.cumulativeHeights[i]) {
                startLineIndex = this.cumulativeHeights.length;
            }
        }
        return startLineIndex;
    }

    drawVisibleText(ctx) {
        if (this.msgContent.length === 0 || !this.cumulativeHeights) return;

        let space = this.h * 1.25
        const startX = this.x + this.padding;
        const startY = this.y + this.padding;
        const clipWidth = this.width - 2 * this.padding;
        const clipHeight = this.height - 2 * this.padding - this.h;
        const visibleBottom = startY + clipHeight;

        ctx.save();

        // alert(ctx.font)
        // ctx.textAlign = 'start';
        // ctx.textBaseline = 'alphabetic';

        ctx.beginPath();
        ctx.rect(startX, startY, clipWidth, clipHeight);
        ctx.clip();
        ctx.textBaseline = "top";

        const startLineIndex = this.getStartLineIndex();
        const heightBeforeStart = startLineIndex > 0
            ? this.cumulativeHeights[startLineIndex - 1]
            : 0;

        let currentDrawY = startY - (this.scrollTop - heightBeforeStart);

        for (let i = startLineIndex; i < this.msgContent.length; i++) {
            const line = this.msgContent[i];
            let lineActualHeight

            let extraOffset = 0;
            if (this.msgContent.length <= 2) {
                extraOffset = 20;
                currentDrawY += extraOffset;
            }

            let lineNumber = 1; // 段内换行计数
            let finalX = startX;
            line.data.forEach((item) => {
                const lines = item.content.split("\n");
                lines.forEach((textLine, lineIndex) => {
                    if (lineIndex > 0) {
                        finalX = startX;
                        lineNumber++;
                    }
                    // 当前文字行的最终Y坐标（段内换行偏移）
                    const textY = currentDrawY + (lineNumber - 1) * this.h;

                    // 超出可视区域底部：直接终止所有绘制
                    if (textY > visibleBottom) {
                        ctx.restore();
                        return;
                    }

                    // 绘制文字（清理空换行）
                    const pureText = textLine.replace(/\n/g, '');
                    if (!pureText) return;
                    // ctx.font = `14px CustomSong`;

                    ctx.fillStyle = item.color;
                    ctx.fillText(pureText, finalX, textY);

                    // 更新X坐标（叠加文字宽度）
                    finalX += ctx.measureText(pureText).width;
                });
            });

            lineActualHeight = lineNumber * this.h + space;

            if (this.msgContent.length <= 2) {
                currentDrawY -= extraOffset;
            }
            currentDrawY += lineActualHeight;

            // 下一行超出可视区域：终止遍历
            if (currentDrawY > visibleBottom) break;
        }

        ctx.restore();
    }
}
//     // 绘制可见区域的文字
//     drawVisibleText(ctx) {
//         if (this.msgContent.length === 0) return

//         const startX = this.x + this.padding;
//         let startY = this.y + this.padding; // 文字基线位置
//         const clipWidth = this.width - 2 * this.padding;
//         const clipHeight = this.height - 2 * this.padding - this.h;
//         ctx.save()
//         ctx.beginPath();
//         ctx.rect(startX, startY, clipWidth, clipHeight);
//         ctx.clip(); // 超出面板的文本自动截断
//         // 设置文字样式
//         ctx.textBaseline = "top"; // 顶线

//         // 计算可见起始行
//         // 可视区域能显示的最大行数 = (面板高度 - 上下内边距) / 行高
//         const startLineIndex = this.getStartLineIndex();
//         // const startLineIndex = Math.floor(this.scrollTop / this.lineHeight);

//         // ctx.fillText("totalContentHeight：" + this.totalContentHeight, 20, 100)
//         // ctx.fillText("height：" + this.height, 20, 40)
//         // // ctx.fillText(this.height - 2 * this.padding, 20, 80)
//         // ctx.fillText("scrollTop：" + this.scrollTop, 20, 20)
//         // ctx.fillText("maxScrollTop" + this.maxScrollTop, 20, 60)
//         // ctx.fillText("lineHeight：" + this.lineHeight, 20, 80)
//         // // ctx.fillText(startLineIndex, 20, 20);

//         // ctx.fillText(this.msgContent.length, 20, 100)

//         // 绘制可见行
//         // 因为这个每次都刷屏幂，当lineHeight回到两行的时候，那明明要四行的，就出现了bug
//         this.msgContent.slice(startLineIndex).forEach((line, index) => {

//             // 只有第一次渲染
//             if (this.msgContent.length <= 2) {
//                 startY += 20
//             }

//             // 关键，超出文本外的弃掉
//             // if (index < startLineIndex) return
//             const originalIndex = startLineIndex + index;

//             // if (!content) return; // 空行跳过

//             // const content = line && line.split('\n');
//             // const currentY = startY + index * this.lineHeight - (this.scrollTop % this.lineHeight);
//             // 因为两行，所以要加this.h，h为14，行距是7，所以lineHeight是21，两行 + 行距就是35

//             // const currentY = startY + index * this.lineHeight

//             // 因为每一段的文字lineHeight都不一样，所以不能用this.lineHeight
//             // const currentY = startY + originalIndex * this.lineHeight;
//             const currentY = startY + originalIndex * line.lineNum * this.h * 1.75;

//             // let finalY1 = currentY - this.scrollTop
//             // let finalY2 = currentY + this.h - this.scrollTop

//             // ctx.fillText("startLineIndex：" + startLineIndex, 20, 120)

//             let finalY1 = currentY - this.scrollTop
//             // let finalY2 = currentY + this.h - this.scrollTop

//             // 行数
//             let lineNumber = 1;
//             let finalX = startX
//             // 分割消息内容填充颜色
//             // 1. 消息类型
//             line.data.forEach((item, i) => {
//                 // 处理换行
//                 const lines = item.content.split("\n");

//                 lines.forEach((line, lineIndex) => {

//                     // 处理换行
//                     if (lineIndex > 0) {
//                         finalX = startX
//                         lineNumber++; // 行号 +1
//                     }

//                 })
//                 ctx.fillStyle = item.color
//                 // alert(JSON.stringify(item.content))
//                 ctx.fillText(item.content.replace(/\n/, ''), finalX, finalY1 + this.h * (lineNumber - 1))

//                 // const pureText = item.content.replace(/\n/, ''); 
//                 let mea = ctx.measureText(item.content.replace(/\n/, ''))
//                 finalX += mea.width
//             })

//             // 恢复原样
//             if (this.msgContent.length <= 2) {
//                 startY -= 20
//             }

//             // ctx.fillText("finalY1：" + finalY1, 20, 140 + 20 * index)

//             // startY = currentY

//             // 超出文本框顶部则停止
//             // if (finalY1 < this.y - this.padding) return;
//             // 超出文本框底部则停止
//             // if (currentY > this.y + this.height - this.padding) return;

//             // content[0] && ctx.fillText(content[0], startX, finalY1);
//             // content[1] && ctx.fillText(content[1], startX, finalY2)
//         });

//         ctx.restore()
//     }
// }

/**
 * 道具类
 */
class ButtonItem {
    static ADDHP200_TYPE = 0                                    // 加200血
    static ADDHP400_TYPE = 1                                    // 加400血
    static ADDHP800_TYPE = 2                                    // 加800血
    static ADDPP5_TYPE = 3                                      // 加5pp

    static YABIBAL_TYPE = 1                                     // 普通亚比球
    static INTER_YABIBAL_TYPE = 2                               // 中级亚比球
    static ELITE_YABIBAL_TYPE = 3                               // 高级亚比球
    static BULE_PERFECT_YABIBAL_TYPE = 4                        // 蓝宝石亚比球
    static PERFECT_YABIBAL_TYPE = 4                             // 百分百精灵球
    static YABIAL_STR_TYPE = 'yabiBal'
    static HP_TYPE = 'hp'                                       // 体力糖
    static PP_TYPE = 'pp'                                       // PP糖
    static STATUS_TYPE = 'status'                               // 异常清除剂

    constructor(obj = {}) {
        let p = {
            btnType: obj.btnType,                               // 按钮类型
            name: obj.name,                                     // 名称
            itemType: obj.itemType,                             // 标识加血/加pp/清除异常
            type: obj.type,                                     // 具体类型，比如200血，400血
            val: obj.val,                                       // 加多少血 / 加多少pp
            num: obj.num,                                       // 数量
            catchRate: obj.catchRate,                           // 捕捉的概率
            currentStatus: "up",                                // 当前状态
            images: [],                                         // 图像
            yabiBar: {
                playableBtn: {                                  // 出战
                    currentStatus: 'up',
                    images: [],
                    x: 975.9,
                    y: 255.73
                },
                skillPanel: {                                   // 技能面板
                    currentStatus: 'up',
                    images: null,
                    x: 967.15,
                    y: 289
                },
                life: {
                    images: [],
                    x: 1053.85,
                    y: 206.63
                }                                               // 血条图片                                       
            },                                                  // 出战按键
            comfirmBtns: {},
            isCatchDone: false,                                 // 是否捕捉成功
            isClick: false,                                     // 是否为点击
            pet: obj.pet,                                       // 对应的亚比对象
            animation: null,                                    // 动画特效对象
            isDoSkillAn: false,                                 // 控制动画的出现时机
            animationCallback: null,                            // 技能释放完成后的回调
            x: obj.x,                                           // 坐标x
            y: obj.y                                            // 坐标y
        }
        Object.assign(this, p)
    }
    // 对外给个实例化方法
    static new(obj) {
        let p = new this(obj)
        p.init()
        return p
    }

    // // 对外给个实例化方法
    // static initYabiItem() {
    //     const obj = {
    //         name: 'yabi',
    //         type: 'yabi',
    //         val: 0,
    //         num: 0
    //     }
    //     let p = new this(obj)
    //     p.init()
    //     return p
    // }

    init() {
        let self = this

        // 初始化照片
        switch (self.btnType) {
            case 'props':
                // 初始化一些图像，比如体力图片、pp图像
                // 初始化hp、pp的照片
                self.images[self.type] = self.images[self.type] || imageFromPath(allImg.buttons.props.item.replace(/\*/, self.type))
                // pp是0
                // self.images[0] = imageFromPath(allImg.props.pp)

                // 加载revertHp动画效果图
                self.animation = Animation.new('revertHp', 2)
                break
            case 'yabi':
                let pets = _main.pets

                // 初始化up状态
                // if (self.pet.isDel) {
                //     self.images = [imageFromPath(allImg.buttons['yabi'].item.path.replace(/\*/, 'gray'))]
                // } else if (self.isClick || self.pet.isPlayable) {
                //     self.images = [imageFromPath(allImg.buttons['yabi'].item.path.replace(/\*/, 'down'))]
                // } else {
                //     self.images = [imageFromPath(allImg.buttons['yabi'].item.path.replace(/\*/, 'up'))]
                // }

                // holder
                self.images['gray'] = imageFromPath(allImg.buttons['yabi'].item.path.replace(/\*/, 'gray'))
                self.images['down'] = imageFromPath(allImg.buttons['yabi'].item.path.replace(/\*/, 'down'))
                self.images['up'] = imageFromPath(allImg.buttons['yabi'].item.path.replace(/\*/, 'up'))

                // 出战
                self.yabiBar.playableBtn.images['up'] = imageFromPath(allImg.buttons['yabi'].yabiBar.path.replace(/\*/, 'up'))
                self.yabiBar.playableBtn.images['hover'] = imageFromPath(allImg.buttons['yabi'].yabiBar.path.replace(/\*/, 'hover'))
                self.yabiBar.playableBtn.images['down'] = imageFromPath(allImg.buttons['yabi'].yabiBar.path.replace(/\*/, 'down'))
                self.yabiBar.playableBtn.images['gray'] = imageFromPath(allImg.buttons['yabi'].yabiBar.path.replace(/\*/, 'gray'))

                // 亚比血条图
                for (let i = 1; i <= allImg.yabi_life_img_url.len; i++) {
                    self.yabiBar.life.images[i] = imageFromPath(allImg.yabi_life_img_url.path.replace(/\*/, i))
                }

                // 技能面板
                self.yabiBar.skillPanel.images = imageFromPath(allImg.buttons['yabi'].skillPanel.path.replace(/\*/, 'skillPanel'))
                break
            case 'capture':
                self.images[self.type] = self.images[self.type] || imageFromPath(allImg.buttons.capture.item.replace(/\*/, self.type))
                self.animation = {}
                // 加载捕捉成功动画效果图
                self.animation['catchDone'] = Animation.new('catchDone', 2)
                // 加载捕捉失败动画效果图
                self.animation['catchFail'] = Animation.new('catchFail', 2)
                break
        }
    }

    handleProps(g) {
        let item = this
        switch (item.itemType) {
            case ButtonItem.HP_TYPE:
                // 如果是体力糖
                // 前提是不要满血
                // 开始做回血数字动画
                if (_main.pets[0].attri.life !== _main.pets[0].currentLife) {
                    let fightNumObj = {
                        type: 'addHp',
                        numSpacing: 25,
                        isDoNumAn: true,
                        offsetY: 0,
                        x: 728,
                        y: 445
                    }
                    _main.pets[0].currentLife += item.val
                    fightNumObj.value = item.val
                    g.addFightNumAnim('pets', fightNumObj)
                }
                break
            case ButtonItem.PP_TYPE:
                let petIndex = _main.pets[0].index
                // 如果是PP糖
                // 所有技能的pp都加一遍
                _main.skill_panels.forEach((skillItem, index) => {
                    skillItem.currentPP += item.val
                    // 最大不能超过总数
                    skillItem.currentPP = Math.min(skillItem.pp, skillItem.currentPP)

                    // 将背包的也修改
                    _main.petPkg[petIndex].skill[index].currentPP = skillItem.currentPP

                    // 如果技能pp不为0，那么状态恢复原样
                    if (skillItem.currentPP !== 0) {
                        _main.skill_panels[index].disabled = true
                        _main.skill_panels[index].changeStatus(skillItem.stateObj.UP)
                        // 修复换宠的
                        _main.petPkg[petIndex].skill[index].disabled = true
                        _main.petPkg[petIndex].skill[index].changeStatus(skillItem.stateObj.UP)
                    }
                })

                g.fightNumObj.type = ButtonItem.PP_TYPE

            // 捕捉按钮 - 亚比球
            case ButtonItem.YABIAL_STR_TYPE:
                // 正在捕捉中
                _main.boss[0].isCatcheding = true

                let random = Math.random()
                // 20%的成功率
                // let captureRam = 0.1

                // // 成功率会随着对面的hp降低而升高
                // let loseLife = _main.boss[0].attri.life - _main.boss[0].currentLife
                // // 每10%就提升10%的成功率
                // let oneVal = loseLife / (_main.boss[0].attri.life / 10)
                // let finalCaptureRam = oneVal * 0.05 + captureRam

                let finalCaptureRate = item.catchRate + _main.buttons[1].catchRate
                if (random <= finalCaptureRate) {
                    item.isCatchDone = true
                } else {
                    item.isCatchDone = false
                }
                break
        }

        // 避免血超标
        if (g.currentBtn.type === 'props') {
            if (_main.pets[0].currentLife > _main.pets[0].attri.life) {
                _main.pets[0].currentLife = _main.pets[0].attri.life
            } else if (_main.pets[0].currentLife < 0) {
                _main.pets[0].currentLife = 0
            }
        }

        // 回合结束,回到战斗界面
        // g.currentBtn.changeStatus('up')
        // // alert(JSON.stringify(g.currentSkill))
        // _main.pets[0].currentSkill = item
        // g.currentBtn = _main.buttons[2]
        // g.currentBtn.changeStatus('down')
    }

    // changeStatus(currentStatus) {
    //     // 初始化up状态
    //     self.images = [imageFromPath(allImg.buttons['yabi'].item.path.replace(/\*/, currentStatus))]
    // }

    // 让其他的holder变灰色，当前的holder变down
    switchHolderToDown() {
        // let petPkg = _main.petPkg

        // for (let pet of petPkg) {
        //     // item.pet.isPlayable = false
        //     pet.isPlayable = false
        // }
        // petPkg[this.pet.index].isPlayable = true

        let buttonItem = _main.buttons[3].buttonItem
        for (let item of buttonItem) {
            item.pet.isPlayable = false
        }
        this.pet.isPlayable = true
    }

    // 绘制出战和技能面板
    drawPlayableAndSkillPanel(ctx) {
        let self = this,
            pet = self.pet,      // 对应亚比信息
            btn = self.yabiBar.playableBtn,
            x = btn.x,
            y = btn.y,
            currentStatus = btn.currentStatus,
            images = btn.images


        // 根据状态绘制出战图片
        ctx.drawImage(images[currentStatus], x, y)

        // 获取技能信息填充数据
        // 1. 填充holder对应名字
        pet.drawPetName(ctx, 'petBar', 965, 226.83)

        // self.yabiBar.life.images[i]
        // 绘制血条图
        // 绘制血条
        pet.drawHp(ctx, self.yabiBar.life.images, 995.2, 250.83)

        // 绘制等级
        pet.drawLevel(ctx, 1111.1, 250.83)

        // 绘制技能面板
        let sp = self.yabiBar.skillPanel
        images = sp.images
        x = sp.x
        y = sp.y
        ctx.drawImage(images, x, y)

        let h = allImg.buttons['yabi'].skillPanel.h

        // 动态生成，3个技能就3个
        for (let [index, item] of pet.skill.entries()) {
            let offsetY = index * h
            if (index === 2) {
                offsetY++
            }
            ctx.drawImage(images, x, y + offsetY)
        }

        // 绘制技能信息
        pet.drawSkillInfo(ctx, 'petBar', 975.65, 311.85)
    }

    draw(ctx) {
        // 绘制holder
        ctx.drawImage(this.images[this.currentStatus], this.x, this.y)

        // 假设图片已加载完成，获取原图宽高
        const originalWidth = this.pet.avatar.width;
        const originalHeight = this.pet.avatar.height;

        // 小窗口图片偏差
        const offsetX = this.pet.avatarHolder.offsetX
        const offsetY = this.pet.avatarHolder.offsetY

        // 缩小比例（例如50%）
        const scale = 0.6;
        const scaledWidth = originalWidth * scale;
        const scaledHeight = originalHeight * scale;

        // 保存当前画布状态（可选，用于后续恢复）
        ctx.save();

        if (this.currentStatus === 'gray') {
            // 设置灰度滤镜（100% 表示完全灰色）
            ctx.filter = 'grayscale(100%)';
        }
        // 重新赋值
        this.x += offsetX
        this.y += offsetY

        // 绘制缩小后的图片
        ctx.drawImage(this.pet.avatar, this.x, this.y, scaledWidth, scaledHeight);
        // ctx.drawImage(this.pet.avatar, this.x + 6, this.y - 2, scaledWidth, scaledHeight);

        // ctx.drawImage(this.pet.avatar, this.x, this.y)

        // ctx.drawImage(this.images[this.currentStatus], this.x, this.y)
        // ctx.drawImage(this.images[0], 905, 200)

        // 重置滤镜（避免影响后续其他绘制）
        ctx.filter = 'none';

        // 恢复画布状态（如果之前调用了 save()）
        ctx.restore();
    }

    builderContent() {
        let self = this
        let content
        if (self.btnType === 'capture') {
            content = `${self.isCatchDone ? '捕捉成功' : '捕捉失败'}`
        } else {
            content = `恢复了${self.val}点${self.itemType === ButtonItem.HP_TYPE ? '体力' : 'PP'}`
        }
        return content
    }

    // 开始画动画
    // 体力 / PP / 捕捉回血动画
    drawSkillAn(g) {
        let self = this,
            ctx = g.context,
            animation,
            images,
            len

        if (self.btnType !== 'capture') {
            animation = self.animation
        } else {
            let type
            if (self.isCatchDone) {
                type = 'catchDone'
            } else {
                type = 'catchFail'
                // 如果失败了，那就回到正常状态
                _main.boss[0].isCatcheding = false
            }
            animation = self.animation[type]
        }
        images = animation.images
        len = images.length

        animation.imgIdx += 1

        // 缓解一下速度
        let index = Math.round(animation.imgIdx / 2) + 1

        // 如果捕捉成功
        if (self.btnType === 'capture') {
            // 逐渐消失
            if (index >= 17 && index <= 32) {
                _main.boss[0].opacity -= 0.07
            }

            if (index === 32) {
                _main.boss[0].opacity = 0
            }
        }

        // 最后一帧，动画结束
        if (index === len - 1) {
            animation.imgIdx = 0
            // 停止动画效果
            g.currentSkill.isDoSkillAn = false

            // 填充消息框
            g.sendMsgToPanel(_main.pets[0], null, self.builderContent())

            // 如果捕捉成功
            if (self.btnType === 'capture' && self.isCatchDone) {
                _main.boss[0].isDel = true
                g.isFightOver = true
                return
            } else if (self.btnType === 'capture' && !self.isCatchDone) {
                _main.boss[0].opacity = 1
            }

            // 前提亚比没阵亡
            // 触发回调
            if (typeof self.animationCallback === 'function') {
                self.animationCallback(); // 执行回调
                self.animationCallback = null; // 清空回调，避免重复触发
            }
        }

        if (self.btnType !== 'capture') {
            ctx.drawImage(images[index], _main.pet_info.x - 175, 30)
        } else {
            ctx.drawImage(images[index], animation.x, animation.y)
        }
    }
}

/**
 * 公共按钮类
 */
class CommonBtn {
    constructor(obj) {
        let c = {
            type: obj.type,                                     // 按钮类型（捕捉，战斗，道具，逃跑，换宠）
            status: obj.status,                                 // 按钮当前状态（up,hover,down,click,gray）
            x: obj.x,                                           // 按钮的x位置
            y: obj.y,                                           // 按钮的y位置
            d: obj.d,                                           // 按钮的大小
            isClick: false,                                     // 是否被点击,以防与悬停事情冲突
            currentObjClicked: null,                            // 当前被点击的对象
            disabled: true,                                     // 是否可被点击
            img: null,                                          // 当前图片
            images: {},                                         // 所有图片列表
            animationCallback: null,                            // 点击之后的回调
            cursorLock: true                                    // cursor样式锁
        }
        Object.assign(this, c)
    }

    draw(ctx) {
        let self = this,
            status = self.status
        ctx.save()
        ctx.beginPath()
        ctx.drawImage(self.images[status], self.x, self.y)
        ctx.closePath()
        ctx.restore()
    }

    // 根据当前状态返回该对应的图片路径
    switchState(status) {
        let self = this
        return self.images[status]
    }

    changeStatus(status) {
        let self = this
        self.status = status
    }
}

// 确定、取消
class ComfirmBtn extends CommonBtn {
    constructor(obj) {
        super(obj)
    }

    static new(obj) {
        let c = new this(obj)
        c.init()
        return c
    }

    init() {
        let self = this
        const keys = ['up', 'hover', 'down', 'click']
        for (let i = 0; i < keys.length; i++) {
            self.images[keys[i]] = imageFromPath(allImg.commonBtn[self.type].path.replace(/\*/, keys[i]))
        }
    }
}

/**
 * 战斗按钮类
 */
class Button extends CommonBtn {
    constructor(obj) {
        super(obj)
        let b = {
            // type: obj.type,                                     // 按钮类型（捕捉，战斗，道具，逃跑，换宠）
            // status: obj.status,                                 // 按钮当前状态（up,hover,down,click,gray）
            // x: obj.x,                                           // 按钮的x位置
            // y: obj.y,                                           // 按钮的y位置
            // d: obj.d,                                           // 按钮的大小
            // isClick: false,                                     // 是否被点击,以防与悬停事情冲突
            // currentObjClicked: null,                            // 当前被点击的对象
            // disabled: true,                                     // 是否可被点击
            // img: null,                                          // 当前图片
            // images: {},                                         // 所有图片列表
            vsLife: [],                                         // 敌方的血量
            catchRate: 0,                                       // 捕捉概率
            buttonItem: [],                                     // 道具对象
            gridPosition: [],                                   // 格子的位置
            panel: null                                         // panel的图片
        }
        Object.assign(this, b)                                   // 将属性挂到对象当中
    }
    static new(obj) {
        const b = new this(obj)
        b.init()
        return b
    }

    // 初始化工作
    init() {
        let self = this,
            button_item_info = _main.button_item_info,              // 信息
            grid_info = button_item_info.grid_info

        // 1. 初始化该按钮各种状态的图片路径
        const keys = ['up', 'hover', 'down', 'gray', 'click']
        for (let i = 0; i < keys.length; i++) {
            self.images[keys[i]] = imageFromPath('/fight/' + allImg.buttons[self.type].path.replace(/\*/, keys[i]))
        }

        // 到自己回合的时候才可点击
        // window._main.isPlayerTurn ? self.disabled = true : self.disabled = false
        // window._main.isPlayerTurn ? self.changeStatus('up') : self.changeStatus('gray')

        // // 初始化战斗的时候是被按下的
        if (self.type === 'battle' && _main.pets[0].isSelectSkill) {
            self.isClick = true
            self.status = 'down'
        }

        // 2. 初始化面板
        self.panel = imageFromPath(allImg.buttons[self.type].panel)

        // 初始化道具图片
        switch (self.type) {
            case 'props':
                // Props.new(allImg.)
                for (let [index, d] of button_item_info['props'].data.entries()) {

                    // 初始化格子的位置
                    let position = {
                        x: index % 2 === 0 ? grid_info.x : grid_info.x + grid_info.w + grid_info.gap,               // 一共2列
                        y: grid_info.y + Math.trunc(index / 2) * (grid_info.gap - 2.25 + grid_info.h)                       // 一共2行
                    }
                    self.gridPosition.push(position)

                    // 道具的具体位置
                    let info = {
                        btnType: 'props',
                        name: d.name,
                        itemType: d.itemType,
                        type: d.type,
                        val: d.val,
                        num: d.num,
                        x: position.x + 5.25,               // 一共2列
                        y: position.y + 1                   // 一共2行
                    }

                    if (d.type === ButtonItem.ADDPP5_TYPE) {
                        info.x -= 3
                        info.y += 8
                    }
                    self.buttonItem.push(ButtonItem.new(info))
                }
                break
            case 'capture':
                let y = 296.2
                // 亚比球
                for (let [index, d] of button_item_info['capture'].data.entries()) {
                    // 初始化格子的位置
                    let position = {
                        x: index % 2 === 0 ? grid_info.x : grid_info.x + grid_info.w + grid_info.gap,               // 一共2列
                        y: y + Math.trunc(index / 2) * (grid_info.gap - 2.25 + grid_info.h)                       // 一共2行
                    }
                    self.gridPosition.push(position)

                    // 道具的具体位置
                    let info = {
                        btnType: 'capture',
                        name: d.name,
                        itemType: d.itemType,
                        type: d.type,
                        val: d.val,
                        num: d.num,
                        catchRate: d.catchRate,
                        x: position.x + 5,               // 一共2列
                        y: position.y + 2                   // 一共2行
                    }

                    if (d.type === ButtonItem.ELITE_YABIBAL_TYPE) {
                        info.x -= 3
                        info.y += 3
                    }

                    if (d.type === ButtonItem.PERFECT_YABIBAL_TYPE) {
                        info.x -= 2
                        info.y += 8
                    }

                    self.buttonItem.push(ButtonItem.new(info))
                }

                // vslife血量图
                let len = allImg.buttons.capture.vsLife.len
                for (let j = 1; j <= len; j++) {
                    self.vsLife[j] = imageFromPath(allImg.buttons.capture.vsLife.path.replace(/\*/, j))
                }
                break
            case 'yabi':
                let petPkg = _main.petPkg

                // 根据亚比背包，按顺序进行绘制
                for (let [index, item] of petPkg.entries()) {
                    self.buttonItem.push(ButtonItem.new({
                        btnType: 'yabi',
                        pet: item
                    }))
                }
                break
            case 'escape':
                // 逃跑下有两个按钮
                let btnItem = ButtonItem.new({
                    btnType: 'escape',
                })
                let commonBtns_info = {
                    cancel: {
                        x: 0,
                        y: 0
                    },
                    certain: {
                        x: 0,
                        y: 0
                    }
                }
                for (let key of Object.keys(commonBtns_info)) {
                    let info = {
                        type: key,
                        status: 'up',
                        x: commonBtns_info[key].x,
                        y: commonBtns_info[key].y,
                    }
                    // 初始化按钮
                    btnItem.comfirmBtns[key] = ComfirmBtn.new(info)
                }
                self.buttonItem = btnItem
                break
            // case 'yabi':
            //     self.buttonItem.push(ButtonItem.initYabiItem())
            //     break
        }
    }

    // 绘制界面
    drawPanel(ctx, x, y) {
        let self = this
        ctx.drawImage(self.panel, x, y)
    }

    // draw(ctx) {
    //     let self = this,
    //         status = self.status
    //     ctx.save()
    //     ctx.beginPath()
    //     ctx.drawImage(self.images[status], self.x, self.y)
    //     ctx.closePath()
    //     ctx.restore()
    // }

    // // 根据当前状态返回该对应的图片路径
    // switchState(status) {
    //     let self = this
    //     return self.images[status]
    // }

    // changeStatus(status) {
    //     let self = this
    //     self.status = status
    // }
}

/**
 * 属性类
 */
class AttributesUtils {
    // 基础命名
    static ATTRIBUTE_TYPES = {
        FIGHT: '格斗',
        FLIGHT: '飞行',
        CRAWL: '爬行',
        GROUND: '土',
        DIGITAL: '数码',
        MACHINE: '机械',
        FIRE: '火',
        WATER: '水',
        WOOD: '木',
        ELECTRIC: '电',
        MYSTERIOUS: '神秘',
        ICE: '冰',
        ANCIENT: '上古',
        DARK: '暗黑',
        LIGHT: '光明',
        DRAGON: '龙',
        HOLY: '圣灵',
        GOD_WEAPON: '神兵',
        KING: '王'
    };

    static RELATIONS = {
        FIGHT: '格斗',
        FLIGHT: '飞行',
        CRAWL: '爬行',
        GROUND: '土',
        DIGITAL: '数码',
        MACHINE: '机械',
        FIRE: {
            // 攻击方向：火系攻击对哪些属性克制、弱效
            attack: {
                strongAgainst: ['ICE', 'HOLY', 'MACHINE', 'WOOD'], // 火系攻击克制这些属性
                weakAgainst: ['GROUND', 'ANCIENT', 'LIGHT', 'WATER', 'KING'] // 火系攻击对这些属性弱效
            },
            // 防守方向：哪些属性攻击火系时克制、弱效
            defense: {
                strongAgainst: ['CRAWL', 'KING', 'WATER', 'GROUND'], // 这些属性攻击火系时克制
                weakAgainst: ['MACHINE', 'WOOD', 'ICE'] // 这些属性攻击火系时弱效
            },
        },
        WATER: '水',
        WOOD: '木',
        ELECTRIC: '电',
        MYSTERIOUS: '神秘',
        ICE: {
            attack: {
                strongAgainst: ['FLIGHT', 'CRAWL', 'ANCIENT', 'WOOD'],
                weakAgainst: ['WATER', 'FIRE', 'MACHINE']
            },
            defense: {
                strongAgainst: ['FIGHT', 'MACHINE', 'FIRE', 'GROUND'],
                weakAgainst: ['LIGHT']
            },
        },
        ANCIENT: '上古',
        DARK: '暗黑',
        LIGHT: '光明',
        DRAGON: '龙',
        HOLY: '圣灵',
        GOD_WEAPON: '神兵',
        KING: '王'
    }

    // 伤害倍数
    static damageMultipliers = {
        strong: 2,       // 克制
        hit: 2,         // 暴击
        neutral: 1,      // 正常
        weak: 0.5,       // 微弱 
        superEffective: 3
    }

    // KEY集合的对象，可以用.访问
    static getAttributeKeysObj() {
        // 从映射中提取所有key，生成可.访问的对象
        return Object.keys(AttributesUtils.ATTRIBUTE_TYPES).reduce((obj, key) => {
            obj[key] = key;
            return obj;
        }, {});
    }

    // 判断属性关系
    // 接收：两系别
    // 返回：克制或者微弱
    static getRelation(type, skill_attri, boss_attri) {
        // 首先获取关系集合
        let relationObj = AttributesUtils.RELATIONS[skill_attri]
        if (relationObj[type].strongAgainst.includes(boss_attri)) {
            return 'strong'
        }
        if (relationObj[type].weakAgainst.includes(boss_attri)) {
            return 'weak'
        }
        return 'neutral'         // 正常就是1倍伤害
    }

    static getDamageMultipliers(type, skill_attri, boss_attri) {
        let relation = AttributesUtils.getRelation(type, skill_attri, boss_attri)
        switch (relation) {
            case 'strong':
                return AttributesUtils.damageMultipliers['strong']
            case 'weak':
                return AttributesUtils.damageMultipliers['weak']
            case 'neutral':
                return AttributesUtils.damageMultipliers['neutral']
        }
    }


    static len = 19    // 19个原系

    static imgArr = {}

    // 通过键找到对应的值
    static getAttributeNameByKey(key) {
        return AttributesUtils.ATTRIBUTE_TYPES[key]
    }

    static init() {
        // 加载图片
        AttributesUtils.imgArr['FIRE'] = imageFromPath(allImg.attributes_img_url.replace(/\*/, 'fire'))
        AttributesUtils.imgArr['ICE'] = imageFromPath(allImg.attributes_img_url.replace(/\*/, 'ice'))
        // for (let a of Object.keys(AttributesUtils.ATTRIBUTE_TYPES)) {
        //     AttributesUtils.imgArr[a] = imageFromPath(allImg.attributes_img_url.replace(/\*/, a.toLowerCase()))
        // }
    }

    static draw(ctx, a, x, y) {
        ctx.drawImage(AttributesUtils.imgArr[a], x, y)
    }

    static drawRelationText(ctx, x, y) {
        let textType = AttributesUtils.getRelation('attack', _main.pets[0].attriType, _main.boss[0].attriType)
        let text
        let color
        switch (textType) {
            case 'strong':
                text = '强效'
                color = '#fd1207'   // f61a05  // cc0000
                break
            case 'weak':
                text = '微弱'
                color = 'blue'
                break
            case 'neutral':
                text = '普通'
                color = 'green'
                break
        }
        ctx.save()
        ctx.font = 'bold 15px CustomSong';
        ctx.fillStyle = color
        ctx.fillText(text, x, y)
        ctx.restore()
    }
}

/**
 * 技能类
 */
class Skill {
    constructor(obj) {
        let s = {
            attackType: obj.attackType,                          // 攻击类型（普通physical / 特殊special）
            name: obj.name,                                      // 技能名字
            description: obj.description,                        // 技能描述
            type: obj.type,                                      // 技能的类型（attribute、attack）
            anType: obj.anType,                                  // 动画动作类型
            // triggerPetType: obj.triggerPetType,               // 触发者类型
            triggerPet: obj.triggerPet,                          // 触发者
            power: obj.power,                                    // 威力大小，比如200 
            attribute: obj.attribute,                            // 技能的属性
            currentPP: obj.pp,                                   // 当前的pp
            pp: obj.pp,                                          // pp值，使用次数，比如10
            skillKey: obj.skillKey,                              // 标识技能的key
            disabled: true,                                      // 是否可点,当无pp的时候是不可点状态
            isMiss: false,                                       // 技能是否命中
            img: {},                                             // 面板的图片路径
            isClick: false,                                      // 是否被点击
            currentState: 'up',                                  // 当前技能面板的状态
            skillEffect: obj.skillEffect,                        // 当前技能的效果，比如满血，提升特性等
            debuff: obj.debuff,                                  // 异常对象
            stateObj: {
                UP: 'up',                                        // 弹起
                HOVER: 'hover',                                  // 悬停
                DOWN: 'down',                                    // 按下
                GRAY: 'gray'
            },
            animation: null,                                     // 对应的动画技能 
            imgIndex: 1,                                         // 当前照片的索引
            isDoSkillAn: false,                                  // 控制技能释放时机
            isTipsViewOpen: false,                               // 是否打开提示框
            animationCallback: null,                             // 技能释放完成后的回调
            lockFrame: null,                                     // 技能释放的最后一帧
            defenseLockFrame: null,                              // 对方防御动画defense的释放关键帧
            x: obj.x,                                            // 技能面板的横坐标
            y: obj.y                                             // 技能面板的纵坐标
        }
        Object.assign(this, s)
    }

    static new(obj) {
        console.log('obj', obj);
        let s = new this(obj)
        s.init()
        return s
    }

    // 初始化图片
    init() {
        // 加载属性图片
        AttributesUtils.init()

        let self = this

        if (self.type === 'boss') return

        // 若有pp的时候就渲染这
        const state_list = ['up', 'hover', 'down', 'gray']
        for (let str of state_list) {
            self.img[str] = imageFromPath(allImg.skill_panel.replace(/\*/, str))
        }

        // 如果当前PP <=0 那么就是不可用
        self.disabled = self.currentPP > 0
        self.currentState = self.disabled ? 'up' : 'gray'

        // 初始化技能释放的关键帧
        self.lockFrame = allImg[self.triggerPet.type][_main.currentPetsIndex].skill_animation[self.skillKey].lockFrame
        let len = allImg[self.triggerPet.type][_main.currentPetsIndex].skill_animation[self.skillKey].len
        self.defenseLockFrame = allImg[self.triggerPet.type][_main.currentPetsIndex].skill_animation[self.skillKey].defenseLockFrame || len - Math.min(len + 1, 10)

        // 初始化
        // self.img = imageFromPath(allImg.skill_panel.replace(/\*/,'up'))
    }

    changeSkillAnAbled(abled) {
        this.isDoSkillAn = abled
    }

    // 初始化触发对象
    // initTriggerPet() {
    //     let self = this
    //     // 初始化
    //     switch (self.triggerPetType) {
    //         case 'boss':
    //             self.triggerPet = _main.boss[0]
    //             break
    //         case 'pet':
    //             self.triggerPet = _main.pets[0]
    //             break
    //     }
    // }

    // 触发技能特效
    triggerSkillEffect(g) {
        let self = this,
            triggerPet = self.triggerPet,
            currentAttackYabi = triggerPet.currentAttackYabi,
            skillEffect = self.skillEffect

        skillEffect.split(',').forEach(item => {
            // 如果是提升属性类别
            if (item.includes('Increase')) {
                if (item.includes('Spa')) {
                    const num = item.match(/\d+/)
                    // 算出增值
                    let val = triggerPet.originalAttri.specialAttack * Math.pow(0.417, num)
                    // 提升2级特攻
                    triggerPet.attri.specialAttack += val
                }
            }

            switch (item) {
                // 恢复满血
                case 'HealFullHp':
                    let val = triggerPet.attri.life - triggerPet.currentLife
                    let fightNumObj = {
                        type: 'addHp',
                        numSpacing: 25,
                        isDoNumAn: true,
                        offsetY: 0,
                        x: 728,
                        y: 445
                    }

                    if (self.triggerPet.type === 'boss') {
                        fightNumObj.x = 250
                        fightNumObj.y = 230
                    }

                    triggerPet.currentLife += val
                    fightNumObj.value = val
                    // g.fightNumObj[self.triggerPet.type] = fightNumObj
                    g.addFightNumAnim(triggerPet.type, fightNumObj)
                    break
            }
        })
    }

    drawSkillAn(g) {
        let self = this,
            animation = self.animation,
            ctx = g.context,
            images = animation.images,
            totalFrames = images.length,  // 总帧数
            triggerPet = self.triggerPet,
            currentAttackYabi = triggerPet.currentAttackYabi,
            type = currentAttackYabi.type

        // 用速度参数控制帧索引
        let index = Math.floor(self.imgIndex / 2);
        index = Math.max(0, Math.min(index, totalFrames - 1)); // 强制限制在有效范围

        let lastFrame = self.defenseLockFrame
        // 最后5帧
        if (index === lastFrame) {
            if (self.type !== 'attributes') {
                currentAttackYabi.changeAnimation('defense')
            }
        }

        // 防止索引越界
        if (index === totalFrames - 1) {

            // // 赋值被攻击者
            // g.currentAttackYabied = currentAttackYabi

            if (self.type !== 'attributes') {
                setTimeout(() => {
                    currentAttackYabi.changeAnimation('run')
                }, 200)
            }

            // 判断是否是提升属性
            if (self.type !== 'attributes' && !self.isMiss) {
                // g.fightNumObj[triggerPet.type].type = ""
                // g.fightNumObj[type].type = ""
                // g.addFightNumAnim(triggerPet.type, {
                //     type: ""
                // })
                // g.addFightNumAnim(type, {
                //     type: ""
                // })
                // 绘制伤害
                g.handleDmg(self)
            }

            // 处理Boss的战斗动画
            g.handleBossFightMovie(self)


            self.imgIndex = 0;  // 重置计数器
            // 移除动画
            // _main.pets[0].currentSkill.changeSkillAnAbled(false)
            // 停止动画效果
            g.currentSkill.isDoSkillAn = false
            // 触发回调 TODO，因为只有一方有动画效果
            // if (typeof _main.pets[0].animationCallback === 'function') {
            //     _main.pets[0].animationCallback(); // 执行回调
            //     _main.pets[0].animationCallback = null; // 清空回调，避免重复触发
            // }

            let isMiss = false
            let isHit = false

            // 绘制异常
            // 异常触发
            let statusRate = Math.random()
            let skillRate = self.debuff?.rate

            if (statusRate < skillRate) {

                if (!self.debuff) return

                // 异常触发
                let petType = self.debuff.petType
                // 计算触发回合
                self.debuff.caleTurnCount()

                // 初始是未失效
                self.debuff.isInvalid = false

                switch (petType) {
                    case 'pet':
                        // 异常给自己
                        _main.pet_status[self.debuff.type] = self.debuff
                        break
                    case 'boss':
                        // 异常给boss
                        _main.boss_status[self.debuff.type] = self.debuff
                        break
                }
            }

            function hasFightNumType(fightNumObj, targetKey, checkTypes, onlyActive = true) {
                // 处理边界：targetKey不存在或动画队列为空，直接返回false
                if (!fightNumObj || !fightNumObj[targetKey] || !fightNumObj[targetKey].animQueue || fightNumObj[targetKey].animQueue.length === 0) {
                    return false;
                }
                // 统一转为数组，支持多个类型判断
                const types = Array.isArray(checkTypes) ? checkTypes : [checkTypes];
                // 遍历动画队列，判断是否存在对应类型的动画
                return fightNumObj[targetKey].animQueue.some(anim => {
                    return types.includes(anim.type);
                    // 若只检查活跃动画，需满足isDoNumAn为true
                    // const isActive = onlyActive ? anim.isDoNumAn : true;
                    // return isActive && types.includes(anim.type);
                });
            }

            // 如果是提升属性，则直接让对方行动即可
            // 如果是闪避，则直接让对方行动即可
            const isAttributesType = self.type === 'attributes';
            if (isAttributesType || self.isMiss) {
                isMiss = true
                isHit = false
                g.fillMsgPanel(isMiss, type, "")

                self.triggerSkillEffect(g)

                // 如果是闪避
                if (self.isMiss) {
                    g.missAn.isDoSkillAn = true

                    if (currentAttackYabi.type === 'boss') {
                        g.missAn.x = 140
                        g.missAn.y = 240
                    } else {
                        g.missAn.x = 710
                        g.missAn.y = 370
                    }
                }

                if (typeof self.animationCallback === 'function') {
                    self.animationCallback(); // 执行回调
                    self.animationCallback = null; // 清空回调，避免重复触发
                }
                return
            }

            // 如果是提升属性，则直接让对方行动即可
            // 如果是闪避，则直接让对方行动即可
            // if (g.fightNumObj[triggerPet.type].type === 'attributes' || g.fightNumObj[type].type === 'miss') {
            //     isMiss = true
            //     isHit = false
            //     g.fillMsgPanel(isMiss, isHit)

            //     self.triggerSkillEffect(g)

            //     if (typeof self.animationCallback === 'function') {
            //         self.animationCallback(); // 执行回调
            //         self.animationCallback = null; // 清空回调，避免重复触发
            //     }
            //     return
            // }

            // 如果攻击者状态是睡眠
            if (g.currentAttackYabied.currentDebuff?.type === 'sleepStatus') {
                // 惊醒
                // 异常失效
                g.currentAttackYabied.currentDebuff.isInvalid = true
            }

            // alert(g.fightNumObj.type)

            const isHitType = hasFightNumType(g.fightNumObj, type, 'hit');
            const isNormalType = hasFightNumType(g.fightNumObj, type, 'normal');
            // 如果非闪避，且暴击，则暴击动画，无则无需
            if (isHitType) {
                isHit = true
                isMiss = false
                // 技能动画结束再填充消息框的内容 - 与游戏保持一致
                g.fillMsgPanel(isMiss, type, "hit")

                // 暴击的位置
                switch (currentAttackYabi.type) {
                    case 'pets':
                        g.hitAn.x = -550
                        g.hitAn.y = -750
                        break;
                    case 'boss':
                        g.hitAn.x = -1050
                        g.hitAn.y = -870
                        break
                }
                g.hitAn.isDoSkillAn = true

                // 暴击之后绘制伤害
                g.hitAn.animationCallback = () => {
                    // 绘制伤害
                    // const anim = g.fightNumObj[type].animQueue.find(
                    //     item => item.type === 'hit'
                    // );
                    // anim.isDoNumAn = true

                    g.fightNumObj[type].animQueue.find(anim => anim.type === 'hit').isDoNumAn = true;

                    // g.fightNumObj[type].isDoNumAn = true

                    // 如果战斗结束了
                    //     if (g.currentAttackYabied && g.currentAttackYabied.currentLife <= 0) {
                }
            } else if (isNormalType) {
                isMiss = false
                // 技能动画结束再填充消息框的内容 - 与游戏保持一致
                g.fillMsgPanel(isMiss, type, "normal")

                g.fightNumObj[type].animQueue.find(anim => anim.type === 'normal').isDoNumAn = true;

                // alert(fightNumObj[type].animQueue)

                // 绘制伤害
                // g.fightNumObj[type].isDoNumAn = true

                // 如果战斗结束了
                // if (g.currentAttackYabied && g.currentAttackYabied.currentLife <= 0) {
                //     // g.isFightOver = true
            }

            if (g.currentAttackYabied && g.currentAttackYabied.currentLife <= 0) {
                // g.isFightOver = true
                // g.fightOverAn['failEffect'].isDoSkillAn = true
                // return
                g.currentAttackYabied.isDel = true

                // 切换到换宠的界面
                if (g.currentAttackYabied.type === 'pets') {
                    g.currentBtn = _main.buttons[3]
                }

                if (g.currentAttackYabied.type === 'boss') {
                    // g.currentAttackYabied.isDel = true
                    g.fightOverAn['failEffect'].isDoSkillAn = true
                    return
                } else {
                    // 当前出战亚比阵亡
                    // _main.pets[0].isDel = true
                    // 设置背包亚比为阵亡
                    _main.petPkg[_main.pets[0].index].isDel = true
                    // 设置出战亚比属性为false
                    // g.currentAttackYabied.isPlayable = false
                    // 判断是否全部阵亡
                    for (let [index, item] of _main.petPkg.entries()) {
                        // 如果还有没阵亡的
                        if (!item.isDel) {
                            // 触发当前技能的动画回调，控制对方进行动画
                            if (typeof self.animationCallback === 'function') {
                                self.animationCallback(); // 执行回调
                                self.animationCallback = null; // 清空回调，避免重复触发
                            }
                        }
                    }
                }
            }

            // 判断是否全部阵亡
            // 触发当前技能的动画回调，控制对方进行动画
            if (typeof self.animationCallback === 'function') {
                self.animationCallback(); // 执行回调
                self.animationCallback = null; // 清空回调，避免重复触发
            }
        }

        ctx.drawImage(images[index], animation.x, animation.y);

        self.imgIndex += 1;
    }


    // 绘制技能面板
    draw(ctx) {

        let self = this,
            x = self.x,
            y = self.y,
            currentState = self.currentState,
            img = self.img[currentState],
            description = self.description,
            name = self.name,
            attribute = self.attribute,
            power = self.power,
            currentPP = self.currentPP,
            pp = self.pp

        // 绘制面板
        ctx.drawImage(img, x, y)

        // 启动绘制区域，要不然整个画布都变为灰色了
        // ctx.save()
        // 如果技能不可用，则变为灰色
        if (!self.disabled) {
            ctx.filter = 'grayscale(100%)';
        }

        // if (currentPP === 0) {
        //     alert(ctx.textAlign)
        // }
        // 绘制系别
        AttributesUtils.draw(ctx, attribute, x + 29.35, y + 14.85)

        // 绘制技能名字
        // ctx.font = "16px CustomSong";
        // // daeadf
        // ctx.fillStyle = "#ffffff";
        // ctx.fillText(name, x + 10, y + 64);

        drawGlowingText(ctx, x + 10, y + 64, name)

        // 绘制当前值 / pp值
        ctx.font = "14px CustomSong";
        ctx.fillStyle = "#ffff00";
        const pp_font = currentPP + '/' + pp
        ctx.fillText(pp_font, x + 38, y + 109);

        // 绘制威力
        if (power === 0) {
            power = '—'
            x -= 2
            y -= 5.5
        }
        ctx.fillText(power, x + 55, y + 90);

        ctx.filter = 'none';

        // 跟save配套，要不然会导致内存释放不了而卡顿
        // ctx.restore()
    }

    // 更新是否可点击
    changeDisabled() {
        let self = this
        self.currentPP < self.pp ? self.disabled = false : self.disabled = true
    }

    // 切换状态
    changeStatus(status) {
        let self = this
        self.currentState = status
    }
}

/**
 * 角色类
 * 宠物类继承的基础属性
 */
class Role {
    constructor(obj) {
        let r = {
            // id: Math.random().toFixed(6) * Math.pow(10, 6),
            type: obj.type,                                      // 角色类型（boss或小怪）
            kind: obj.kind,                                      // 角色类别（神武月）
            img: null,                                           // 当前宠物面貌
            x: obj.x,                                            // x轴坐标
            y: obj.y,                                            // y轴坐标
            w: 0,                                                // 图片宽度
            h: 0,                                                // 图片高度
            isAnimeLenMax: false,                                // 是否处于动画最后一帧，用于判断动画是否执行完一轮
        }
        Object.assign(this, r)
    }
}

/**
 * 属性值类（亚比属性）
 */
class Attri {
    static PROP_WHITELIST = [
        'pet',                                          // 对应的亚比
        'attackVal',                                    // 攻击值
        'specialAttack',                                // 特攻
        'defenseVal',                                   // 防御值
        'specialDefend',                                // 特防
        'life',                                         // 血量
        'speed'                                         // 速度值
    ];

    /**
     * 构造函数
     * @param {Object} obj - 属性配置对象
     */
    constructor(obj = {}) {
        Attri.PROP_WHITELIST.forEach(prop => {
            this[prop] = obj[prop] ?? (typeof obj[prop] === 'number' ? 0 : undefined);
        });
    }

    /**
     * 静态工厂方法（简化实例创建）
     * @param {Object} obj - 属性配置对象
     * @returns {Attri} 实例
     */
    static new(obj) {
        let a = new Attri(obj)
        a.init()
        return a;
    }

    init() {
        let self = this
        self.pet.currentLife = self.life
    }
}


/**
 * 宠物类
 */
class Pet extends Role {
    // 实例化工作
    constructor(obj) {
        super(obj)
        let p = {
            w: 0,                                      // 图片的宽度
            h: 0,                                      // 图片的高度
            isDel: false,                              // 判断是否死亡并移除
            isHurt: false,                             // 判断是否受伤
            isSelectSkill: false,                      // 判断是否选好技能
            name: obj.name,
            currentDebuff: null,                       // 当前生效的异常停止对象
            currentIsAct: true,                        // 当前回合是否可以行动
            index: obj.index,                          // 默认第1只上场
            isPlayable: obj.isPlayable,                // 是否为出战亚比
            skill: obj.skill,                          // 技能对象
            catchRate: obj.catchRate,                  // 最终的捕捉概率，但是会受血的影响而影响
            isFirstInit: true,                         // 是否第一次加载
            isHasFightMovie: obj.isHasFightMovie,      // 是否有战斗出场动画
            currentFightMovieStatus: '',
            currentFightMovieCB: null,
            scaledWidth: null,                         // 宽  
            scaledHeight: null,                        // 高
            opacity: 1,                                // 透明度
            // attri: {                                // 亚比能力值
            //     attackVal: 50,                      // 攻击值
            //     specialAttack: 100,                 // 特攻
            //     defenseVal: 100,                    // 防御值
            //     specialDefend: 100,                 // 特防
            //     life: 1000,                         // 血量
            //     speed: 50                           // 速度值
            // },
            // attri: obj.attri,                      // 亚比能力值 TODO 学习力
            // currentLife: obj.attri.life,           // 当前血条值
            attri: null,                              // 亚比能力值 TODO 学习力
            currentLife: null,                        // 当前血条值
            // character: obj.character,               // 性格
            currentSkill: null,                       // 记录当前回合选择的技能
            currentAttackYabi: null,                  // 当时回合的攻击对象
            // animationCallback: null,                // 动画结束后的回调
            // actionTypeList: ['run', 'attack1', 'attack2', 'attributes', 'defense', 'entrance'],
            fightAnimation: {},
            action: 'run',                          // attack
            attriType: obj.attriType,               // 系别、上古系
            level: obj.level,                       // 等级
            avatar: obj.avatar,                     // 头像
            avatarHolder: obj.avatarHolder,         // 头像框
            isCatcheding: false,                    // 是否正在被捕捉中
            attackPetID: 0,                         // 当前pk的id
            kind: obj.kind,                         // 类型
            type: obj.type,                         // BOSS类型,boss
            // 动画对象 - 动态创建
            // entrance: null,                         // 入场动画对象
            state: 'run',                               // 当前值
            // state_RUN: 1,                           // 静态动状态
            // state_ATTACK1: 2,                        // 攻击状态
            // state_ATTACK2: 3,                        // 攻击状态
            // state_ATTRIBUTES: 4,                    // 提升属性状态
            // state_defense: 5,                       // 防御状态
            // state_entrance: 6,                      // 入场状态
            originalX: null,
            originalY: null,
            animationCallback: null                 // 动作状态的回调，比如暴击过后是attack
        }
        // 将变量值给实例
        Object.assign(this, p)
    }

    // 创建，并初始化当前对象
    static new(obj) {
        let p = new this(obj)
        p.init()
        return p
    }

    // 等比例缩放绘制图像 - 只能缩小
    // drawImageProportionally(ctx, img, x, y, maxWidth, maxHeight) {
    //     // 获取原始图像的宽高
    //     const originalWidth = img.width;
    //     const originalHeight = img.height;

    //     // 计算宽高比
    //     const aspectRatio = originalWidth / originalHeight;

    //     // 初始设置目标宽高为原始宽高
    //     let targetWidth = originalWidth;
    //     let targetHeight = originalHeight;

    //     // 根据最大宽度限制计算
    //     if (targetWidth > maxWidth) {
    //         targetWidth = maxWidth;
    //         targetHeight = targetWidth / aspectRatio;
    //     }

    //     // 根据最大高度限制计算（确保不超过高度限制）
    //     if (targetHeight > maxHeight) {
    //         targetHeight = maxHeight;
    //         targetWidth = targetHeight * aspectRatio;
    //     }

    //     // 绘制等比例缩放后的图像
    //     ctx.drawImage(img, x, y, targetWidth, targetHeight);

    //     // 返回实际绘制的尺寸
    //     return { width: targetWidth, height: targetHeight };
    // }
    // drawImageProportionally(ctx, img, x, y, targetW, targetH, allowEnlarge = true) {
    //     // 1. 获取原图宽高和宽高比
    //     const originalW = img.width;
    //     const originalH = img.height;
    //     const aspectRatio = originalW / originalH; // 原图宽/高比例，核心是保持这个值不变

    //     // 2. 计算目标宽高（支持放大/缩小）
    //     let finalW, finalH;
    //     // 先按目标宽度计算高度，看是否超出目标高度
    //     const calcHByW = targetW / aspectRatio;
    //     if (calcHByW <= targetH) {
    //         // 按目标宽度适配：高度未超，最终宽=目标宽，高=目标宽/比例
    //         finalW = targetW;
    //         finalH = calcHByW;
    //     } else {
    //         // 按目标高度适配：高度超了，最终高=目标高，宽=目标高×比例
    //         finalH = targetH;
    //         finalW = finalH * aspectRatio;
    //     }

    //     // 3. 控制是否允许放大（可选开关）
    //     if (!allowEnlarge) {
    //         // 不允许放大：最终尺寸不能超过原图尺寸
    //         finalW = Math.min(finalW, originalW);
    //         finalH = Math.min(finalH, originalH);
    //     }

    //     // 4. 绘制等比例图像（支持放大/缩小）
    //     ctx.drawImage(img, x, y, finalW, finalH);
    //     return { width: finalW, height: finalH };
    // }

    // 绘制亚比的战斗动画
    drawFightMovie(ctx) {
        let self = this,
            fightAnimation = self.fightAnimation,
            type = self.currentFightMovieStatus

        if (!type) return

        // 只有boss有战斗动画
        if (self.type !== 'boss') return

        // 只播放一次
        // if (fightAnimation[type].anLock) {
        //     fightAnimation[type].isDoSkillAn = true
        //     fightAnimation[type].anLock = false
        // };

        // 前提是有回调
        if (self.currentFightMovieCB) {
            // 如果有回调的话
            fightAnimation[type].animationCallback = self.currentFightMovieCB
        } else {
            // 默认的回调，防止重复调用
            fightAnimation[type].animationCallback = () => {
                self.currentFightMovieStatus = null
            }
        }

        // 动画一直保持运行的
        fightAnimation[type].isDoSkillAn = true
        fightAnimation[type].draw(ctx)
    }

    // 绘制亚比技能信息
    drawSkillInfo(ctx, type, x, y) {
        let skill = this.skill
        let h = allImg.buttons['yabi'].skillPanel.h

        switch (type) {
            case 'petBar':
                const config = {
                    glowColor: '#285c66', // 保持原颜色
                    // textColor: '#FFFFFF',
                };

                for (let [index, item] of skill.entries()) {
                    let offsetY = index * h
                    ctx.save()

                    ctx.fillStyle = "#ffffff";
                    ctx.font = "14px CustomSong";

                    // 绘制技能名字
                    drawGlowingText(ctx, x, y + offsetY, item.name, config)

                    // 绘制技能系别
                    AttributesUtils.draw(ctx, item.attribute, x + 122.2, y + offsetY - 18)

                    // 威力
                    // 绘制威力
                    if (item.power === 0) {
                        item.power = '—'
                        // ctx.fillText(item.power, x + 50, y + offsetY + 22);
                        ctx.fillText(item.power, x + 48, y + offsetY + 27);
                    } else {
                        ctx.fillText(item.power, x + 48, y + offsetY + 27);
                    }


                    // 绘制当前值 / pp值
                    ctx.fillStyle = "#ffff00";
                    const pp_font = item.currentPP + '/' + item.pp
                    ctx.fillText(pp_font, x + 103, y + offsetY + 24);
                    ctx.restore()
                }
                break
        }
    }

    // 绘制亚比名字
    drawPetName(ctx, type, x, y) {
        switch (type) {
            case 'petBar':
                const config = {
                    glowColor: '#CC6600', // 保持原颜色
                    textColor: '#FFCC00',
                };
                drawGlowingText(ctx, x, y, this.name, config)
                break
        }
    }

    // 亚比HP血条值
    drawHp(ctx, images, x, y) {
        let content = this.currentLife + "/" + this.attri.life

        // 1. HP的血条图
        let index = Math.floor(this.currentLife / (this.attri.life / (images.length - 1)))
        index = Math.max(1, Math.min(images.length - 1, index))
        ctx.drawImage(images[index], 1057.75, 211.28)
        // 2. HP文字
        ctx.save()
        // 设置文字样式
        ctx.font = '16px CustomSong'; // 字体大小和字体族
        ctx.fillStyle = '#000000'; // 填充颜色
        ctx.fillText(content, x, y)
        ctx.restore();
    }

    // 亚比level等级
    drawLevel(ctx, x, y) {
        const config = {
            fontSize: 18,
            glowColor: '#CCFFFF', // 保持原颜色
            textColor: '#FF0000',
        };
        drawGlowingText(ctx, x, y, this.level, config)
    }

    // 亚比头像
    drawAvatar(ctx) {
        let self = this,
            index = self.index
        ctx.drawImage(self.avatar, _main.pet_info.data[index].avatar.x, _main.pet_info.data[index].avatar.y)
    }

    // 换宠的绘制


    // 锚点设为图片中心，目标坐标(x=200, y=200) → 缩放时中心始终在(200,200)
    // drawPet(
    //     img, 
    // 200, // 锚点（中心）的目标X坐标
    // 200, // 锚点（中心）的目标Y坐标
    // 0.5, // 基础缩放
    //     config,
    //     ctx,
    //     { x: 0.5, y: 0.5 }, // 锚点：图片中心
    // 0.8, // 额外缩小（最终缩放=0.5×0.8=0.4）
    // 0.6, // 透明度
    // true // 随缩放渐变透明度
    // );

    // 绘制单张图片（支持 X/Y 偏移）
    // drawPet(img, x, y, scale, config, ctx) {
    //     console.log('x', x);
    //     console.log('y', y);
    //     console.log('drawPet - img', img);
    //     // if (img === null) {
    //     //     return
    //     // }

    //     // 基础坐标：右下角对齐基准点
    //     const baseX = x - img.width;
    //     const baseY = y - img.height;

    //     // 应用最终偏移
    //     let finalX = (baseX + config.offsetX) * scale;
    //     let finalY = (baseY + config.offsetY) * scale;

    //     // 等比例缩放计算
    //     let scaledWidth = img.width * scale;
    //     let scaledHeight = img.height * scale;

    //     // 绘制图片
    //     ctx.drawImage(img, finalX, finalY, scaledWidth, scaledHeight);

    //     // ctx.fillRect(finalX, finalY, 10, 10); // x,y  左上角的点
    //     // ctx.fillRect(finalX + img.width, finalY, 10, 10); // x,y  右上角的点
    //     // // 中间点
    //     // ctx.fillRect(scaledX, scaledY, 10, 10); // x,y  缩小的点

    //     // ctx.fillRect(finalX, finalY + img.height, 10, 10); // x,y  左下上角的点
    //     // ctx.fillRect(finalX, finalY + img.height, 10, 10); // x,y  左下上角的点
    //     // ctx.fillRect(finalX + img.width, finalY + img.height, 10, 10); // x,y  右下角的点
    // }

    // 计算阴影中心，用于亚比的统一对齐
    // calcShadowCenter() {
    //     let self = this,
    //         stateName = self.switchState(),   // 判断当前状态是攻击还是防御...
    //         index = self.index,
    //         anType = self[stateName]?.anType
    //     let shadow = allImg[self.type][index].shadow

    //     // 强制所有运算数为浮点数
    //     const offsetX = parseFloat(shadow.offsetX);
    //     const offsetY = parseFloat(shadow.offsetY);
    //     const w = parseFloat(shadow.w);
    //     const h = parseFloat(shadow.h);
    //     const halfW = w / 2.0;
    //     const halfH = h / 2.0;

    //     return {
    //         x: Number((offsetX + halfW).toFixed(6)),
    //         y: Number((offsetY + halfH).toFixed(6)),
    //         offsetX,
    //         offsetY
    //     };
    // }

    // 计算阴影中心，用于亚比的统一对齐
    getShadowCenter() {
        let self = this,
            index = self.index,
            action = self.switchState(),
            anType = self[action]?.anType

        return allImg[self.type][index][anType][action].shadowCenter
    }

    drawPet(ctx, img, x, y) {
        let self = this,
            shadowCenter = self.getShadowCenter()
        // x和y是和中心位置重合的
        let finalX = x - shadowCenter.x  // 相当于x左移
        let finalY = y - shadowCenter.y  // 相当于y上移

        ctx.save()

        // 如果是在捕捉中
        if (self.isCatcheding) {
            self.opacity = Math.max(0, Math.min(1, self.opacity))
            ctx.globalAlpha = self.opacity;
        } else {
            ctx.globalAlpha = 1
        }

        // 绘制图片
        ctx.drawImage(img, finalX, finalY);

        ctx.restore()
        // ctx.fillRect(finalX, finalY, 10, 10); // x,y  左上角的点
        // ctx.fillRect(finalX + img.width, finalY, 10, 10); // x,y  右上角的点
        // // 中间点
        // ctx.fillRect(scaledX, scaledY, 10, 10); // x,y  缩小的点

        // ctx.fillRect(finalX, finalY + img.height, 10, 10); // x,y  左下上角的点
        // ctx.fillRect(finalX, finalY + img.height, 10, 10); // x,y  左下上角的点
        // ctx.fillRect(finalX + img.width, finalY + img.height, 10, 10); // x,y  右下角的点
    }

    // 换宠专用
    drawSwitchPet(ctx, img, x, y) {
        let self = this,
            shadowCenter = self.getShadowCenter()

        // 如果缩放结束，恢复初始尺寸并返回
        if (_main.isSwitchPetOver) {
            self.scaledWidth = img.width;
            self.scaledHeight = img.height;
            return
        }

        // 初始化变量（只初始化一次）
        if (self.isFirstInit) {
            // 初始缩放尺寸（完全保留原逻辑）
            self.scaledWidth = img.width;
            self.scaledHeight = img.height;

            // 记录初始尺寸（用于计算百分比，关键！）
            self.initialScaledWidth = self.scaledWidth;
            self.initialScaledHeight = self.scaledHeight;

            // 透明度相关（保留你的配置）
            self.opacity = 1.0;
            self.opacityStep = 0.05;
            self.minOpacity = 0.1;

            // 百分比缩放配置（通用核心）
            self.targetScalePercent = 0.2; // 目标缩放比例（20%）
            self.scalePercentStep = 0.03; // 每帧缩放步长（3%，可调整速度）

            self.isFirstInit = false
        }

        // 应用最终偏移
        let currentX = x - shadowCenter.x;
        let currentY = y - shadowCenter.y;

        let scaledX = currentX + img.width / 2 - 33
        let scaledY = currentY + img.height / 2 + 33

        // ------------ 核心修正：按百分比缩小+同步透明 ------------
        // 1. 计算当前缩放百分比（相对于初始尺寸）
        const currentScalePercent = self.scaledWidth / self.initialScaledWidth;

        // 2. 按百分比缩小（未达到20%则继续）
        if (currentScalePercent > self.targetScalePercent) {
            // 计算新的缩放百分比（不低于目标比例）
            const newScalePercent = Math.max(self.targetScalePercent, currentScalePercent - self.scalePercentStep);

            // 按新百分比计算尺寸（等比例，通用适配所有宠物）
            self.scaledWidth = self.initialScaledWidth * newScalePercent;
            self.scaledHeight = self.initialScaledHeight * newScalePercent;

            // 3. 同步减少透明度
            self.opacity = Math.max(self.minOpacity, self.opacity - self.opacityStep);
        }

        // 4. 计算「图片当前左上角」到「缩放中心 scaledX/scaledY」的偏移量
        const offsetToCenterX = scaledX - currentX;
        const offsetToCenterY = scaledY - currentY;

        // 5. 计算缩小后的新偏移量（保证中心不变）
        const shrinkRatio = self.scaledWidth / img.width; // 缩小比例（当前尺寸/初始缩放尺寸）
        const newOffsetToCenterX = offsetToCenterX * shrinkRatio;
        const newOffsetToCenterY = offsetToCenterY * shrinkRatio;

        // 6. 计算最终绘制位置
        const finalX = scaledX - newOffsetToCenterX;
        const finalY = scaledY - newOffsetToCenterY;
        // ------------------------------------------------------------------------

        // ------------ 透明度设置 ------------
        ctx.save();
        ctx.globalAlpha = self.opacity;

        // 绘制图片
        ctx.drawImage(img, finalX, finalY, self.scaledWidth, self.scaledHeight);

        ctx.restore();
    }

    // 绘制方法
    // ctx是画布
    draw(ctx) {
        let self = this,
            stateName = self.switchState(),   // 判断当前状态是攻击还是防御...
            index = self.index,
            anType = self[stateName]?.anType

        if (!self.isHurt) {
            // 未受伤时，绘制正常动画
            // self[stateName]获取的是动画对象
            // stateName是状态的key
            console.log('self', self);
            console.log('self[stateName]', self[stateName]);
            // ctx.drawImage(self[stateName].img, self.x, self.y)
            // 绘制时指定宽度和高度，实现缩放
            // self.drawImageProportionally(
            //     ctx,
            //     self[stateName].img,
            //     self.x,
            //     self.y,
            //     200,  // 最大宽度限制
            //     300   // 最大高度限制
            // );
            // self.drawImageProportionally(
            //     ctx,                // canvas 上下文
            //     self[stateName].img,// 要绘制的图像
            //     self.x,             // 绘制的X坐标
            //     self.y,             // 绘制的Y坐标
            //     300,                // 目标宽度（适配这个宽度）
            //     500,                // 目标高度（适配这个高度）
            //     true                // 允许放大（默认true，可省略）
            // );
            if (self.type === 'boss') {
                index = 0
            }
            // 赋值宽和高
            // if (stateName === 'run') {
            //     self.w = self[stateName].img.width
            //     self.h = self[stateName].img.height
            // }

            console.log('self[stateName]', self[stateName]);

            if (!_main.isSwitchPetAnDoIt && self.type === 'pets') {
                self.drawSwitchPet(ctx, self[stateName].img, self.x, self.y);
            } else {
                if (self[stateName].img === null) {
                    // alert(self[stateName].img)
                }

                // if (self.type === 'boss' && stateName === 'run') {
                //     // 49.599999999999994  257
                //     // alert(self.x - self.getShadowCenter().x) 
                //     // 73.10000000000002 392
                //     // alert(self.y - self.getShadowCenter().y) 
                //     ctx.fillRect(self.x - self.getShadowCenter().x, self.y - self.getShadowCenter().y, 10, 10)
                // }
                self.drawPet(ctx, self[stateName].img, self.x, self.y);
            }
        } else {
            // 受伤时，绘制防御动画
            ctx.save()
            ctx.beginPath()
            // ctx.drawImage(self[stateName].img, self.x, self.y)
            ctx.closePath()
            ctx.restore()
        }
    }

    // 封装通用过滤和初始化函数
    // initActionsList(sourceList, actionTypeList, self) {
    //     let filteredActions
    //     sourceList.forEach((item, index) => {
    //         console.log('item', item);
    //         self.kind = item.name
    //         self.index = index
    //         console.log('self', self);
    //         console.log('index', index);
    //         // 1. 过滤出存在的动作类型
    //         filteredActions = actionTypeList;
    //         const actionTypeKeys = Object.keys(item);
    //         filteredActions = filteredActions.filter(key => actionTypeKeys.includes(key));

    //         console.log('filteredActions', filteredActions);
    //         // 2. 初始化动画并挂载到self上
    //         filteredActions.forEach(action => {
    //             console.log('action', action);
    //             console.log('self2', self);
    //             self[action] = Animation.new(self, action, 2);
    //         });
    //     });
    // }

    initActions(yabi, actionTypeList, self) {
        let filteredActions
        // self.kind = yabi.name
        // 1. 过滤出存在的动作类型
        const actionTypeKeys = Object.keys(yabi);

        // ["attack","attributes","defense","run"]
        // ["run","attack1","attack2","hit","defense","attributes"]
        // filteredActions = actionTypeList.filter(key => actionTypeKeys.includes(key));
        // 2. 初始化动画并挂载到self上
        actionTypeKeys.forEach(action => {
            self[action] = Animation.new(action, 2, self.type, 'actionAnimation');
            if (action === 'run') {
                self.w = self['run'].images[1].width
                self.h = self['run'].images[1].height
                let shadowCenter = allImg[self.type][self.index][self['run']?.anType]['run'].shadowCenter
                // self.bossPanelX = self.x - shadowCenter.x
                self.bossPanelX = 130
                self.bossPanelY = self.y - shadowCenter.y - 71.25
            }
            self[action].stages = yabi[action].stages
        });

    }

    // 初始化战斗动画 
    initFightMovie(obj, self) {
        let fightAnimation = this.fightAnimation
        self.currentFightMovieStatus = 'ApexIce'

        for (let item in obj) {
            fightAnimation[item] = Animation.new(item, 2.5, 'boss', 'fightAnimation');
            fightAnimation[item].x = obj[item].x
            fightAnimation[item].y = obj[item].y
        }

        // 两个出场动画的回调
        self.currentFightMovieCB = () => {
            self.currentFightMovieStatus = 'Opening'
            self.currentFightMovieCB = () => {
                _main.isFightMovieDoIt = true

                // 刷新按钮的状态
                for (let item of Object.values(_main.buttons)) {
                    item.changeStatus('up')
                }
                _main.buttons[2].changeStatus('down')

                // boss进场
                _main.boss[0].changeAnimation('entrance')

                // 然后关闭动画
                _main.boss[0].currentFightMovieStatus = null
                _main.boss[0].currentFightMovieCB = null
                fightAnimation['ApexIce'].animationCallback = null
                fightAnimation['Opening'].animationCallback = null
            }
        }
        // fightAnimation['ApexIce'].animationCallback = () => {
        //     this.currentFightMovieStatus = 'Opening'
        //     fightAnimation['Opening'].animationCallback = () => {
        //         _main.isFightMovieDoIt = true
        //         _main.isPlayerTurn = true
        //         // 刷新按钮的状态
        //         for (let item of Object.values(_main.buttons)) {
        //             item.changeStatus('up')
        //         }
        //         _main.buttons[2].changeStatus('down')

        //         // boss进场
        //         _main.boss[0].changeAnimation('entrance')

        //         // 然后关闭动画
        //         this.currentFightMovieStatus = null

        //         fightAnimation['ApexIce'].animationCallback = null
        //         fightAnimation['Opening'].animationCallback = null
        //     }
        // }
    }

    /**
     * 动画初始化工作
     * 初始化宠物
     */
    init() {
        let self = this,
            actionTypeList = self.actionTypeList,
            index = self.index
        if (self.type === 'boss') {
            index = 0
            self.initFightMovie(allImg[self.type][index]['fightAnimation'], self);
            // self.changeAnimation('entrance')
        } else {
            // 加载头像资源
            self.avatar = imageFromPath(allImg['pets'][index].avatar)
        }

        self.initActions(allImg[self.type][index]['actionAnimation'], actionTypeList, self);

        self.originalX = self.x
        self.originalY = self.y
    }


    /**
     * 动画初始化工作
     */
    // init() {
    //     let self = this,
    //         setPetAnfn = null

    //     setPetAnfn = {
    //         // 神武月
    //         shenwuyue() {
    //             // 静态动
    //             self.run = Animation.new(self, 'run', allImg.pets.shenwuyue.run.len)
    //             // 攻击
    //             self.attack = Animation.new(self, 'attack', allImg.pets.shenwuyue.attack.len)
    //             // 提升属性
    //             self.attributes = Animation.new(self, 'attributes', allImg.pets.shenwuyue.attributes.len)
    //             // 防御
    //             self.defense = Animation.new(self, 'defense', allImg.pets.shenwuyue.defense.len)
    //             console.log('self.action', self.action);  // 当前状态是攻击
    //         },
    //         // 爆焰吉拉
    //         jila() {
    //             // 静态动
    //             self.run = Animation.new(self, 'run', 2)
    //             // 攻击
    //             self.attack = Animation.new(self, 'attack', 2)
    //             // 提升属性
    //             self.attributes = Animation.new(self, 'attributes', 2)
    //             // 防御
    //             self.defense = Animation.new(self, 'defense', 2)
    //             console.log('self.action', self.action);  // 当前状态是攻击
    //         },
    //         // 冰拳艾斯
    //         bq_ice() {
    //             // 入场动画
    //             self.entrance = Animation.new(self, 'entrance', 2)
    //             // 静态动
    //             self.run = Animation.new(self, 'run', 2)
    //             // 攻击
    //             self.attack = Animation.new(self, 'attack', 2)
    //             // 提升属性
    //             self.attributes = Animation.new(self, 'attributes', 2)
    //             // 防御
    //             self.defense = Animation.new(self, 'defense', 2)
    //             console.log('self.action', self.action);  // 当前状态是攻击
    //         }
    //     }

    //     // 执行对应宠物初始化方法
    //     for (let key in setPetAnfn) {
    //         // 比如神武月，就执行神武月的动画初始化工作
    //         if (self.kind === key) {
    //             setPetAnfn[key]()
    //         }
    //     }
    // }

    // 判断宠物是否阵亡
    checkPetIsDel() {
        let self = this
        // 血条值为0则阵亡，同时要标记背包中的宠物为阵亡状态
        self.currentLife <= 0 ? self.isDel = true : self.isDel = false
    }

    // 自动攻击，即托管
    autoAttack(g) {
        let self = this

        let skill_panels
        let len


        // 如果是boss类型
        if (self.type === 'boss') {
            // 获取boss技能的个数
            // len = window._main.boss_skill.length

            // 技能信息
            // let boss_skill_info = window._main.boss_info.data[0].skill_panel_info
            // 生成 1-4 的随机整数（包括 1 和 4）
            // let randomNum = Math.floor(Math.random() * len) + 1;

            // 改变技能概率 attributes技能20% attack80%
            let rate = Math.random()
            // 属性技能的概率
            let expectRate = 0.1
            let attributesSkills = _main.boss_skill.filter(item => item.type === 'attributes')
            let attackSkills = _main.boss_skill.filter(item => item.type === 'attack')

            // let skill = _main.boss_skill[randomNum - 1]
            let skill
            let randomNum
            // 如果小于期望阈值0.2,即20%
            if (rate <= expectRate) {
                skill_panels = attributesSkills.filter(item => item.currentPP > 0)
                len = skill_panels.length
                randomNum = Math.floor(Math.random() * len) + 1;

                skill = skill_panels[randomNum - 1]
            } else {
                skill_panels = attackSkills.filter(item => item.currentPP > 0)
                len = skill_panels.length
                randomNum = Math.floor(Math.random() * len) + 1;

                skill = skill_panels[randomNum - 1]
            }
            // skill = _main.boss_skill[1]

            self.currentAttackYabi = _main.pets[0]

            // 得找回原来的index，用来初始化动画
            let index = _main.boss_skill.indexOf(skill)
            // if(new Set(_main.boss_skill).has(skill)) {
            //     index = _main.boss_skill.indexOf(skill)
            // } 

            // let type = skill.type
            // let name = skill.name    // 技能名字
            // 倒计时结束
            // g.isPauseFightCountDown = true
            self.isSelectSkill = true
            self.currentSkill = skill

            if (skill) {
                let skillIndex = skill.skillKey.replace('skill', '')
                // 减PP
                if (self.currentSkill.currentPP !== 0 && self.currentIsAct) {
                    _main.boss_skill[skillIndex - 1].currentPP -= 1
                }
                // // 初始化动画
                // const role = {
                //     type: randomNameKey,
                //     index: self.index
                // }
                // 初始化技能动画
                self.currentSkill.animation = Animation.initSkillAn('boss', index + 1)
            }

            // 表示回合结束
            // window._main.isPlayerTurn = true

            return skill        // 返回技能信息
        } else {
            // 没有阵亡的前提下：
            skill_panels = window._main.skill_panels.filter(item => item.currentPP > 0)

            if (skill_panels.length === 0) {
                _main.pets[0].currentSkill = 'yabi'
                return 'yabi'
            }

            len = skill_panels.length
            let skill

            // 回到战斗界面
            g.currentBtn.changeStatus('up')
            g.currentBtn = _main.buttons[2]
            g.currentBtn.changeStatus('down')

            if (!_main.pets[0].isDel) {
                // 技能信息
                // let pet_info = window._main.pet_info.data[0].skill_panel_info
                // 生成 1-4 的随机整数（包括 1 和 4）
                let randomNum = Math.floor(Math.random() * len) + 1;
                // const randomNameKey = 'skill' + randomNum
                skill = skill_panels[randomNum - 1]
                // 倒计时结束
                // g.isPauseFightCountDown = true
                self.isSelectSkill = true

                self.currentAttackYabi = _main.boss[0]

                let pet = _main.pets[0]
                pet.currentSkill = skill

                let index = skill.skillKey.replace('skill', '')

                // 自动选择攻击对象
                let attackRandomNum = Math.floor(Math.random() * _main.boss.length) + 1;
                pet.currentAttackYabi = _main.boss[attackRandomNum - 1]
                skill.triggerPet = pet

                // 减PP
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
                    _main.skill_panels[index - 1].changeStatus(skill.stateObj.GRAY)
                    // 要修改内存的数据才可以
                    _main.petPkg[pet.index].skill[index - 1].disabled = false
                    // 然后变成灰色 - 换宠的时候
                    _main.petPkg[pet.index].skill[index - 1].changeStatus(skill.stateObj.GRAY)
                }

                // 初始化动画
                // const role = {
                //     type: randomNameKey,
                //     index: self.index
                // }
                // 初始化技能动画
                _main.pets[0].currentSkill.animation = Animation.initSkillAn("pets", randomNum)
                // 表示回合结束
                // window._main.isPlayerTurn = false
            }
            // 如果出战亚比阵亡，那就随便一只没有阵亡的亚比上场
            else {
                // 1. 过滤掉阵亡的亚比
                let lifePet = _main.petPkg.filter((item) => {
                    return !item.isDel
                })

                let len = lifePet.length
                // 生成 1-len 的随机整数（包括 1 和 len）
                let randomNum = Math.floor(Math.random() * len) + 1;
                // const randomNameKey = 'skill' + randomNum

                let index = lifePet[randomNum - 1].index

                skill = lifePet[index]

                // 做换宠动作
                // 开始换宠动画
                // 换宠代码
                // g.currentYabiClickedIndex = index

                // 让活的这个出战是true，其他是false
                _main.buttons[3].buttonItem[index].switchHolderToDown()
                g.currentYabiClickedIndex = index
                _main.isSwitchPetAnDoIt = false
                _main.isSwitchPetOver = false

                // // 2. 换宠
                // _main.pets[0] = lifePet[randomNum - 1]
                // // 3. 重新设置攻击对象
                // _main.boss[0].currentAttackYabi = _main.pets[0]
                // _main.pets[0].currentAttackYabi = _main.boss[0]
                // _main.pets[0].currentSkill = 'yabi'
                // g.currentSkill = 'yabi'


                // // 更换技能面板
                // _main.skill_panels = _main.pets[0].skill

                // // 4.按钮回到战斗
                // g.currentBtn = _main.buttons[2]

            }

            // g.currentAttackYabied = self.currentAttackYabi
            return skill        // 返回技能信息
        }
    }

    // 做相对应的动画
    // doAnimation(type) {
    //     let self = this
    //     // 根据类型做相对应的动画
    //     switch (type) {
    //         case 'attributes':
    //             self.changeAnimation('attributes')
    //             break
    //         case 'attack':
    //             self.changeAnimation('attack')
    //             break
    //     }
    // }

    async doAnimation(skill, g, callback) {
        let self = this;

        // 如果是换宠，则让对面执行动画即可
        if (self.currentSkill === 'yabi' || self.isDel) {
            callback()
            return
        }

        // 存储回调函数到当前实例（方便在帧循环中调用）
        self.currentSkill && (self.currentSkill.animationCallback = callback);

        if (Object.hasOwn(self.currentSkill, 'btnType')) {
            // 处理逻辑
            // self.currentSkill.handleProps(g)
            // self.currentSkill.isDoSkillAn = true
            return
        }

        // 赋值被攻击者
        g.currentAttackYabied = skill.triggerPet.currentAttackYabi

        // 如果当前回合不能行动，则返回
        if (!self.currentIsAct) {
            // 前提是不能是道具
            // 所以前提是战斗
            // 如果当前的技能对象有btnType，证明是点了按钮，那么就没有回调
            // if (!Object.hasOwn(self.currentSkill, 'btnType')) {
            //     callback()
            // }
            callback()
            // alert(self.currentSkill.name)
            return
        }

        // 如果还在防御，则缓一会
        // if (self.state === 'defense') {
        //     setTimeout(() => {
        //         self.changeAnimation(skill.anType);
        //     }, 200)
        //     return
        // }

        // if (skill.isHit && self.hit) {
        //     self.animationCallback = () => {
        //         self.changeAnimation(skill.anType);
        //     }
        //     self.changeAnimation('hit');
        //     return
        // }

        // 使用Promise是因为要等异步任务完成之后再执行，就涉及同步问题
        const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

        // 如果还在防御，则等待200ms后执行后续逻辑
        if (self.state === 'defense') {
            await delay(200); // 等待异步任务完成
            self.changeAnimation(skill.anType);
        }

        if (skill.isHit && self.hit) {
            self.animationCallback = () => {
                self.changeAnimation(skill.anType);
            };
            self.changeAnimation('hit');
            return;
        }

        // 根据类型切换动画
        self.changeAnimation(skill.anType);
    }

    // 攻击方法
    attack() {
        let self = this
        // self.bullets[self.bullets.length] = Bullet.new(self)
    }

    handleStateAn(stateName) {
        let self = this
        // self[stateName].stages如果该动作有动画调整的话
        // if (self.type !== 'pets' || !self[stateName].stages) return
        if (!self[stateName].stages) return

        // const stages = [
        //     {
        //         key: 'stage1',
        //         startIdx: 0,
        //         endIdx: 25,
        //         startX: self.x,
        //         startY: self.y,
        //         targetX: 630,
        //         targetY: 500,
        //         easePower: 50, // 缓动指数
        //         stayFrames: null, // 无停留
        //         stayPos: null, // 停留时的固定坐标（null则保持上一帧）
        //         // speedScale: 1.2 // stage1：1.2倍速
        //          speedScale: 0.1
        //     },
        //     {
        //         key: 'stage2',
        //         startIdx: 21,
        //         endIdx: 25,
        //         startX: 630,
        //         startY: 500,
        //         targetX: 300,
        //         targetY: 400,
        //         easePower: 1,
        //         stayFrames: null,
        //         stayPos: null,
        //         speedScale: 1.2 // stage2：0.8倍速（稍慢）
        //     },
        //     {
        //         key: 'stage3',
        //         startIdx: 25,
        //         endIdx: 34,
        //         startX: 300,
        //         startY: 400,
        //         targetX: 630,
        //         targetY: 500,
        //         easePower: 5,
        //         stayFrames: { start: 33, end: 34 }, // 33~34帧停留
        //         stayPos: { x: 630, y: 500 }, // 停留时固定的坐标
        //         speedScale: 0.1 // stage3：原速
        //     },
        //     {
        //         key: 'stage4',
        //         startIdx: 34,
        //         endIdx: 38,
        //         startX: 700,
        //         startY: 520,
        //         targetX: self.originalX,
        //         targetY: self.originalY,
        //         easePower: 50,
        //         stayFrames: null,
        //         stayPos: null,
        //         speedScale: 0.1 // stage4：1.5倍速（更快）
        //     }
        // ];

        let stages = self[stateName].stages

        if (!stages) return

        // 修改第一步和最后一步
        if (stages[0] && !stages[0].startX && !stages[0].startY) {
            stages[0].startX = self.x
            stages[0].startY = self.y
        }
        if (stages[stages.length - 1] && !stages[stages.length - 1].targetX && !stages[stages.length - 1].targetY) {
            stages[stages.length - 1].targetX = self.originalX
            stages[stages.length - 1].targetY = self.originalY
        }


        // 为每个阶段计算总偏移量，并组装最终的移动数据
        self.attack1MoveData = {
            stages: stages.map(stage => ({
                ...stage,
                totalDeltaX: stage.targetX - stage.startX,
                totalDeltaY: stage.targetY - stage.startY
            })),
            initialized: true
        };

        const moveData = self.attack1MoveData;
        const imgIdx = self[stateName].imgIdx;

        // 工具函数：判断当前帧是否在停留区间内
        const isInStayFrames = (stayConfig, currentIdx) => {
            if (!stayConfig) return false;
            // 单帧+持续时间模式：frame为起始帧，duration为停留帧数
            if (stayConfig.frame !== undefined && stayConfig.duration !== undefined) {
                const start = stayConfig.frame;
                const end = stayConfig.frame + stayConfig.duration - 1;
                return currentIdx >= start && currentIdx <= end;
            }
            // 帧区间模式：start和end为停留的起始/结束帧
            if (stayConfig.start !== undefined && stayConfig.end !== undefined) {
                return currentIdx >= stayConfig.start && currentIdx <= stayConfig.end;
            }
            return false;
        };

        // 工具函数：计算移动后的坐标并四舍五入
        const calculatePosition = (stage, progress) => {
            const easeProgress = Math.pow(progress, stage.easePower);
            const x = stage.startX + stage.totalDeltaX * easeProgress;
            const y = stage.startY + stage.totalDeltaY * easeProgress;
            return {
                x: Math.round(x),
                y: Math.round(y)
            };
        };

        // 工具函数：处理单个阶段的坐标更新逻辑
        const handleStage = (stage) => {
            // 仅处理当前帧在阶段范围内的情况
            if (imgIdx < stage.startIdx || imgIdx > stage.endIdx) return;

            // 判断是否处于停留帧
            if (isInStayFrames(stage.stayFrames, imgIdx)) {
                // 若配置了停留坐标，则使用固定坐标；否则保持上一帧坐标
                if (stage.stayPos) {
                    self.x = stage.stayPos.x;
                    self.y = stage.stayPos.y;
                }
            } else {
                // 计算基础进度（原逻辑）
                const baseProgress = (imgIdx - stage.startIdx) / (stage.endIdx - stage.startIdx);
                const progress = Math.min(baseProgress * stage.speedScale, 1);
                // 计算并更新坐标
                const pos = calculatePosition(stage, progress);
                self.x = pos.x;
                self.y = pos.y;
            }
        };

        // 遍历所有阶段，统一处理
        moveData.stages.forEach(handleStage);
    }

    // 更新状态
    update(game) {
        let self = this,
            index = self.index,
            stateName = self.switchState(),
            anType = self[stateName]?.anType


        // if(!self[stateName]) return

        // 如果类型是boss，那就是一只亚比
        if (self.type === 'boss') {
            index = 0
        }

        // 如果阵亡则结束游戏
        if (self.isDel && self.type === 'boss') {
            return
        }

        // 修改当前动画序列长度
        let animateLen = allImg[self.type][index][anType][stateName].len
        // 累加动画计数器
        self[stateName].count += 1
        // 设置角色动画运行速度
        self[stateName].imgIdx = Math.floor(self[stateName].count / self[stateName].fps)
        // 一整套动画完成后重置动画计数器
        self[stateName].imgIdx === animateLen - 1 ? self[stateName].count = 0 : self[stateName].count = self[stateName].count
        // self[stateName].imgIdx === animateLen ? self[stateName].count = 0 : self[stateName].count = self[stateName].count
        // 绘制动画
        if (game.state === game.state_START || game.state === game.state_FIGHTNING) {
            console.log('self[stateName].images', self[stateName].images);
            console.log('self[stateName].images[self[stateName].imgIdx', self[stateName].images[self[stateName].imgIdx]);
            // 设置当前帧动画对象
            self[stateName].img = self[stateName].images[self[stateName].imgIdx]

            // 处理动画的动作,比如移动
            self.handleStateAn(stateName)

            // if (self[stateName].imgIdx === animateLen - 20) {
            //     // 根据类型进行对应的操作
            //     switch (stateName) {
            //         case 'attributes':
            //             // 提升属性
            //             // game.fightNumObj[self.type].type = 'attributes'
            //             // game.addFightNumAnim(self.type, {
            //             //     type: "attributes"
            //             // })
            //             // 提升属性
            //             self.currentSkill.changeSkillAnAbled(true)
            //             break;
            //     }
            // } else if (self[stateName].imgIdx === animateLen - 5) {
            //     // 根据类型进行对应的操作
            //     // switch (stateName) {
            //     //     case 'attack1':
            //     //         self.currentSkill.changeSkillAnAbled(true)
            //     //         break
            //     // }
            // }


            if (stateName !== 'run' && stateName !== 'entrance' && stateName !== 'hit' && stateName !== 'defense') {
                let lockFrame = self.currentSkill.lockFrame ? self.currentSkill.lockFrame : animateLen - 1
                // 释放技能
                if (self[stateName].imgIdx === lockFrame) {
                    self.currentSkill.changeSkillAnAbled(true)
                }
            }

            if (self[stateName].imgIdx === animateLen - 1) {

                // if (stateName !== 'run' && stateName !== 'entrance' && stateName !== 'hit' && stateName !== 'defense') {
                //     self.currentSkill.changeSkillAnAbled(true)
                // }

                // 如果是暴击动作，然后还要连贯攻击动作，回调就是攻击动作
                // if (stateName === 'hit') {
                if (typeof self.animationCallback === 'function') {
                    self.animationCallback && self.animationCallback()
                    self.animationCallback = null
                    self.update(game)
                }
                // }

                // 'defense'手动控制
                if (stateName !== 'run' && stateName !== 'hit' && stateName !== 'defense') {
                    // 复位
                    self.x = self.originalX
                    self.y = self.originalY
                    self.changeAnimation('run')
                    // 更换了状态，要立马更新，要不然下个动画的self[stateName].img为null
                    self.update(game)
                }

                // switch (stateName) {
                //     case 'attributes':
                //         break;
                //     case 'attack1':
                //     case 'attack2':
                //         self.currentSkill.changeSkillAnAbled(true)
                //         break
                // }

                // 根据类型进行对应的操作
                // switch (stateName) {
                //     case 'attributes':
                //         break;
                //     case 'attack1':
                //     case 'attack2':
                //         self.currentSkill.changeSkillAnAbled(true)
                //         break
                //     case 'attack':
                // // if (self.type !== 'boss') {
                // //     self.currentSkill.changeSkillAnAbled(true)
                // // }

                // // 伤害模块
                // // 攻击对方
                // let currentAttackYabi = self.currentAttackYabi

                // // 当前被攻击的对象
                // game.currentAttackYabied = currentAttackYabi

                // // alert(game.currentAttackYabied.name)

                // let baseDmg = 400

                // // 暴击率为50%
                // // 暴击率（范围 0~1，例如 0.1 表示10%）
                // let random = Math.random()
                // let hitRate = 0.5
                // // 闪避率
                // let missRate = 0.2
                // let isMiss = random <= missRate
                // let isHit = random <= hitRate
                // let fightNumObj
                // // let isHit = true

                // // 如果是闪避则做动画然后结束函数
                // if (isMiss) {
                //     game.fightNumObj.type = 'miss'
                //     game.missAn.isDoSkillAn = true
                //     switch (self.type) {
                //         case 'pets':
                //             game.missAn.x = 140
                //             game.missAn.y = 240
                //             break;
                //         case 'boss':
                //             game.missAn.x = 710
                //             game.missAn.y = 370
                //             break
                //     }
                //     break
                // }

                // // 获取关系倍数
                // let dmgMultipliers = AttributesUtils.getDamageMultipliers('attack', self.attriType, self.currentAttackYabi.attriType)

                // if (isHit) {
                //     // 绘制伤害数字,需要根据位置判断
                //     fightNumObj = {
                //         type: 'hit',
                //         numSpacing: 28,
                //         // isDoNumAn: true,
                //         offsetY: 0,
                //         x: 0,
                //         y: 0
                //     }

                //     // game.missAn.x = 200
                //     // game.missAn.y = 200
                //     // game.missAn.x = 710
                //     // game.missAn.y = 370
                //     // game.missAn.isDoSkillAn = true
                //     // 在这里调用绘画一秒就被覆盖了，所以不能在这里写
                //     // game.missAn.draw(game.context)

                //     // TODO 系别伤害
                //     baseDmg = baseDmg * AttributesUtils.damageMultipliers.hit

                //     switch (self.type) {
                //         case 'pets':
                //             game.hitAn.x = -1050
                //             game.hitAn.y = -870
                //             break;
                //         case 'boss':
                //             game.hitAn.x = -550
                //             game.hitAn.y = -750
                //             break
                //     }
                // } else {
                //     // 绘制伤害数字,需要根据位置判断
                //     fightNumObj = {
                //         type: 'normal',
                //         numSpacing: 20,
                //         // isDoNumAn: true,
                //         offsetY: 0,
                //         x: 0,
                //         y: 0
                //     }
                // }

                // switch (self.type) {
                //     case 'pets':
                //         fightNumObj.x = 250
                //         fightNumObj.y = 200
                //         break;
                //     case 'boss':
                //         fightNumObj.x = 728
                //         fightNumObj.y = 395
                //         break
                // }

                // // 调整暴击位置
                // if (isHit) {
                //     switch (self.type) {
                //         case 'pets':
                //             // boss的数字位置
                //             fightNumObj.x = 200
                //             fightNumObj.y = 250
                //             break;
                //     }
                // }
                // // 伤害计算公式
                // baseDmg = baseDmg * dmgMultipliers

                // currentAttackYabi.currentLife -= baseDmg

                // // 相对应背包的亚比血条也更新
                // if (currentAttackYabi.type === 'pets') {
                //     _main.petPkg[currentAttackYabi.index].currentLife = currentAttackYabi.currentLife
                // }

                // fightNumObj.value = baseDmg
                // game.fightNumObj = fightNumObj
                // if (currentAttackYabi.currentLife <= 0) {
                //     currentAttackYabi.isDel = true
                //     game.isFightOver = true
                //     // currentAttackYabi.currentLife += 1
                // }
                //         break
                // }

                // switch (self.type) {
                //     case 'pets':
                //         break
                //     case 'boss':
                //         break
                // }
                // 导致出场动画报错 Uncaught TypeError: Cannot read properties of null (reading 'width')， img为null
                // if (stateName !== 'run') {
                //     // 复位
                //     self.x = self.originalX
                //     self.y = self.originalY
                //     self.changeAnimation('run')
                //     // 更换了状态，要立马更新，要不然下个动画的self[stateName].img为null
                //     self.update(game)
                // }

                // 触发回调
                // if (typeof self.animationCallback === 'function') {
                //     console.log('animationCallback', self.animationCallback);
                //     self.animationCallback(); // 执行回调
                //     self.animationCallback = null; // 清空回调，避免重复触发
                // }
                // 动画做完
                // 另一方再做动画
                // if (self.type === 'boss') {
                //     if (typeof _main.boss[0].animationCallback === 'function') {
                //         _main.boss[0].animationCallback(); // 执行回调
                //         _main.boss[0].animationCallback = null; // 清空回调，避免重复触发
                //     }
                // }
            }
        }
    }
    // 
    canAttack() {
        let self = this,
            isPlayerTurn = window._main.isPlayerTurn

        // 当轮到自己回合时，可以点击技能与按钮
        // if(isPlayerTurn) {
        //     self.changeAnimation('run')
        // }

    }


    /**
    * 判断角色状态并返回对应动画对象名称方法
    */
    // switchState() {
    //     let self = this,
    //         state = self.state,
    //         obj = {
    //             run: self.state_RUN,
    //             attack1: self.state_ATTACK1,
    //             attack2: self.state_ATTACK2,
    //             attributes: self.state_ATTRIBUTES,
    //             defense: self.state_defense,
    //             entrance: self.state_entrance
    //         }
    //     for (let key in obj) {
    //         if (state === obj[key]) {
    //             return key
    //         }
    //     }
    // }

    switchState() {
        let self = this,
            state = self.state
        return state
    }


    /**
     * 切换角色动画
     * game => 游戏引擎对象
     * action => 动作类型
     *  -attack: 攻击
     *  -run: 静态动
     *  -attributes: 提升属性
     *  -defense: 防御
     */
    // changeAnimation(action) {
    //     let self = this,
    //         stateName = self.switchState(),
    //         obj = {
    //             run: self.state_RUN,
    //             attack1: self.state_ATTACK1,
    //             attack2: self.state_ATTACK2,
    //             attributes: self.state_ATTRIBUTES,
    //             defense: self.state_defense,
    //             entrance: self.state_entrance
    //         }
    //     if (action === stateName) return

    //     // 解决使用体力糖会报错的bug
    //     obj[action] && (self.state = obj[action]);
    // }

    changeAnimation(action) {
        let self = this,
            stateName = self.state

        if (action === stateName) return

        // 解决使用体力糖会报错的bug
        if (!action) return

        self.state = action;

    }
}
