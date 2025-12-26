/**
 * 游戏运行主函数
 */
class Main {
    constructor() {
        let m = {
            fireDrogenIndex: 1,
            loading: null,                                // loading 动画对象
            isPlayerTurn: false,                          // 控制回合
            currentTurnCount: 0,                          // 当前回合数
            isFightBeginShowDoIt: false,                  // 第一次出场动画
            isFightMovieDoIt: false,                       // Boss的出战动画
            isShowAnDoIt: false,                          // 出场动画是否做了
            isSwitchPetAnDoIt: true,                      // 换宠动画是否做
            isSwitchPetOver: false,                       // 缩小亚比完毕标识
            fightDownCount: 0,                            // 倒计时全局变量
            currentTurnPet: null,                         // 当前回合的亚比
            // imgIdx: 1,                                 // 当前倒计时的index
            currentPetsIndex: 0,                          // 当前上场的宠物index
            button_item_info: {                           // 道具栏data
                grid_info:
                {
                    // x >= 985 && x <= 1048 && y >= 218 && y <= 281
                    w: 63,                      // 第一个格子的宽
                    h: 63,                      // 第一个格子的高
                    x: 985,                     // 第一个格子的x
                    y: 218,
                    // x: 990.25,                     // 第一个格子的x
                    // y: 219,                     // 第一个格子的y
                    gap: 10                     // 格子之间的间隔
                },
                props: {
                    total: 2,                    // 总页
                    pageSize: 8,                  // 页码，八个格子
                    currentPage: 1,              // 当前页
                    data: [
                        {
                            name: '高级体力糖',
                            type: ButtonItem.ADDHP200_TYPE,
                            itemType: ButtonItem.HP_TYPE,
                            val: 200,
                            num: 10
                        },
                        {
                            name: 'pp',
                            type: ButtonItem.ADDPP5_TYPE,
                            itemType: ButtonItem.PP_TYPE,
                            val: 10,
                            num: 5
                        },
                        {
                            name: '中级体力糖',
                            type: ButtonItem.ADDHP400_TYPE,
                            itemType: ButtonItem.HP_TYPE,
                            val: 400,
                            num: 8
                        },
                        {
                            name: '究极体力糖',
                            type: ButtonItem.ADDHP800_TYPE,
                            itemType: ButtonItem.HP_TYPE,
                            val: 800,
                            num: 5
                        },
                    ]
                },
                capture: {
                    total: 1,                    // 总页
                    pageSize: 6,                  // 页码，八个格子
                    currentPage: 1,              // 当前页
                    data: [
                        {
                            name: '普通亚比球',
                            type: ButtonItem.YABIBAL_TYPE,
                            itemType: ButtonItem.YABIAL_STR_TYPE,
                            catchRate: 0.05,
                            num: 10
                        },
                        {
                            name: '中级亚比球',
                            type: ButtonItem.INTER_YABIBAL_TYPE,
                            itemType: ButtonItem.YABIAL_STR_TYPE,
                            catchRate: 0.1,
                            num: 20
                        },
                        {
                            name: '高级亚比球',
                            type: ButtonItem.ELITE_YABIBAL_TYPE,
                            itemType: ButtonItem.YABIAL_STR_TYPE,
                            catchRate: 0.15,
                            num: 14
                        },
                        {
                            name: '蓝宝石亚比球',
                            type: ButtonItem.PERFECT_YABIBAL_TYPE,
                            itemType: ButtonItem.YABIAL_STR_TYPE,
                            catchRate: 1,
                            num: 6
                        }
                    ]
                }
            },
            // 文字
            fight_skill_fonts: null,                     // 技能文字对象
            pets: [],                                    // 当前上场宠物对象
            petPkg: [],                                  // 背包亚比对象
            // pet_info: {                                 // BOSS对象信息
            //     x: 850,                                 // x 轴坐标
            //     y: 600,                                 // y 轴坐标    
            //     position: [
            //         { name: 'shenwuyue', type: 'pets' },
            //     ]
            // },
            // 系别克制面板
            attriImgs: {},                                  // 存储系别图片路径的
            // attribute_panel_RR: {                           // 克制面板
            //     pets_attri: 'fire',
            //     boss_attri: 'ice',
            //     RR: 'restrain'                              // 克制
            // },
            skill_panel_positions: {
                w: 82.55,
                h: 118.95,
            },
            pet_holder_positions: {
                w: 55.6,
                h: 48
            },
            // 异常对象
            // 当前的状态
            boss_status: {},
            pet_status: {},
            // 场上可触发的状态
            status: {
                boss: [],
                pet: []
            },
            pet_info: {
                x: 777,                                 // x 轴坐标
                y: 547,                                 // y 轴坐标  
                data: [
                    {
                        name: '爆焰吉拉',
                        type: 'pets',
                        attriType: AttributesUtils.getAttributeKeysObj().FIRE,
                        level: 100,
                        isPlayable: false,                        // 是否为首宠
                        attri: {                                  // 亚比能力值
                            attackVal: 500,                       // 攻击值
                            specialAttack: 500,                   // 特攻
                            defenseVal: 5000,                     // 防御值
                            specialDefend: 5000,                  // 特防
                            life: 5000,                           // 血量
                            speed: 1                             // 速度值
                        },
                        avatar: {     // 头像的信息
                            x: 857.15,
                            y: -1,
                            w: 116,
                            h: 116,
                            // 换宠小窗口的偏差
                            avatarHolder: {
                                offsetX: 6,
                                offsetY: -2
                            }
                        },
                        skill_panel_info: {
                            skill1: {
                                name: '魔高一丈',
                                description: '100% 提升自身特攻两级',
                                type: 'attributes',
                                anType: 'attributes',
                                skillEffect: 'IncreaseSpa2Stage',
                                effect: {
                                    rate: 1,
                                    type: 'sleepStatus',
                                    petType: 'pet',
                                    effect: '睡眠2回合',
                                    turnCount: 3,
                                    x: 550,
                                    y: 430
                                },
                                power: 0,
                                attribute: AttributesUtils.getAttributeKeysObj().FIRE,
                                // pp: 1,
                                pp: 2,
                                x: 959.15,
                                y: 221.9,
                            },
                            skill2: {
                                attackType: 'special',                          // 攻击类型（普通physical / 特殊special）
                                name: '烈火熊熊',
                                description: '对敌方造成一定烈焰伤害',
                                type: 'attack',
                                anType: 'attack',
                                skillEffect: '',
                                effect: '',
                                power: 300,
                                attribute: AttributesUtils.getAttributeKeysObj().FIRE,
                                // pp: 5,
                                pp: 1,
                                x: 1058.15,
                                y: 221.9,
                            },
                            skill3: {
                                attackType: 'physical',
                                name: '火龙咆哮',
                                description: '释放一条火龙,对敌方造成一定烈焰伤害',
                                type: 'attack',
                                anType: 'attack',
                                skillEffect: '',
                                effect: '',
                                power: 240,
                                attribute: AttributesUtils.getAttributeKeysObj().FIRE,
                                // pp: 5,
                                pp: 5,
                                x: 959.15,
                                y: 363.9,
                            },
                            skill4: {
                                attackType: 'special',
                                name: '烈焰焚天',
                                description: '对敌方造成一定烈焰伤害',
                                type: 'attack',
                                anType: 'attack',
                                skillEffect: '',
                                effect: '',
                                power: 300,
                                attribute: AttributesUtils.getAttributeKeysObj().FIRE,
                                // pp: 5,pp :0,
                                pp: 0,
                                x: 1058.15,
                                y: 363.9,
                            }
                        },
                    },
                    {
                        name: '冰拳艾司',
                        type: 'pets',
                        attriType: AttributesUtils.getAttributeKeysObj().ICE,
                        level: 100,
                        isPlayable: false,                      // 是否为首宠
                        avatar: {
                            x: 844.8,
                            y: -12.85,
                            w: 86,
                            h: 91.75,
                            // 换宠小窗口的偏差
                            avatarHolder: {
                                offsetX: -1,
                                offsetY: -10
                            }
                        },
                        attri: {                                 // 亚比能力值
                            attackVal: 500,                      // 攻击值
                            specialAttack: 500,                  // 特攻
                            defenseVal: 5700,                    // 防御值
                            specialDefend: 5700,                 // 特防
                            life: 5000,                          // 血量
                            // speed: 50                         // 速度值
                            speed: 50                            // 速度值
                        },
                        skill_panel_info: {
                            skill1: {
                                name: '魔高一丈',
                                description: '提高2级特攻',
                                type: 'attributes',
                                anType: 'attributes',
                                skillEffect: 'IncreaseSpa2Stage',        // 技能特效
                                effect: '',
                                power: 0,
                                attribute: AttributesUtils.getAttributeKeysObj().ICE,
                                pp: 20,
                                x: 959.15,
                                y: 221.9,
                            },
                            skill2: {
                                name: '恢复性睡眠',
                                description: '对敌方造成一定烈焰伤害',
                                type: 'attributes',
                                anType: 'attributes',
                                skillEffect: 'HealFullHp',
                                effect: {
                                    rate: 1,
                                    type: 'sleepStatus',
                                    petType: 'pet',
                                    effect: '睡眠2回合',
                                    turnCount: 3,
                                    x: 580,
                                    y: 440
                                },
                                power: 300,
                                attribute: AttributesUtils.getAttributeKeysObj().ICE,
                                pp: 5,
                                x: 1058.15,
                                y: 221.9,
                            },
                            skill3: {
                                attackType: 'special',
                                name: '冰瀑寒花',
                                description: '提高2级特攻',
                                type: 'attack',
                                anType: 'attack2',
                                skillEffect: '',
                                effect: '',
                                power: 240,
                                attribute: AttributesUtils.getAttributeKeysObj().ICE,
                                pp: 5,
                                x: 959.15,
                                y: 363.9,
                            },
                            skill4: {
                                attackType: 'special',
                                name: '霜之哀伤',
                                description: '对敌方造成一定烈焰伤害',
                                type: 'attack',
                                anType: 'attack2',
                                skillEffect: '',
                                effect: '',
                                power: 300,
                                attribute: AttributesUtils.getAttributeKeysObj().ICE,
                                pp: 5,
                                x: 1058.15,
                                y: 363.9,
                            }
                        },
                    },
                ]
            },
            roles_info: [],
            boss: [],                               // 实例化对象数组
            boss_info: {                            // 初始化参数
                x: 257,                                 // 初始 x 轴坐标，递增量 80
                y: 392,
                data: [
                    {
                        name: '冰拳艾司',
                        type: 'boss',
                        attriType: AttributesUtils.getAttributeKeysObj().ICE,
                        level: 100,
                        isHasFightMovie: true,                   // 是否有出场动画
                        catchRate: 0.8,                          // 捕捉概率
                        attri: {                                 // 亚比能力值                                                       
                            attackVal: 1000,                     // 攻击值
                            specialAttack: 400,                  // 特攻
                            defenseVal: 9999,                    // 防御值
                            specialDefend: 9999,                 // 特防
                            life: 10000,                         // 血量
                            speed: 50                            // 速度值
                        },
                        skill_panel_info: {
                            skill1: {
                                name: '魔高一丈',
                                description: '提高2级特攻',
                                type: 'attributes',
                                anType: 'attributes',
                                skillEffect: 'IncreaseSpa2Stage',
                                effect: '',
                                power: 0,
                                attribute: AttributesUtils.getAttributeKeysObj().ICE,
                                pp: 0,
                                x: 959.15,
                                y: 221.9,
                            },
                            skill2: {
                                name: '恢复性睡眠',
                                description: '对敌方造成一定烈焰伤害',
                                type: 'attributes',
                                anType: 'attributes',
                                skillEffect: 'HealFullHp',
                                effect: {
                                    rate: 1,
                                    type: 'sleepStatus',
                                    petType: 'boss',
                                    effect: '睡眠2回合',
                                    turnCount: 5,
                                    x: 70,
                                    y: 275
                                },
                                power: 300,
                                attribute: AttributesUtils.getAttributeKeysObj().ICE,
                                pp: 5,
                                x: 1058.15,
                                y: 221.9,
                            },
                            skill3: {
                                attackType: 'special',
                                name: '冰瀑寒花',
                                description: '提高2级特攻',
                                type: 'attack',
                                anType: 'attack1',
                                skillEffect: '',
                                effect: '',
                                power: 240,
                                attribute: AttributesUtils.getAttributeKeysObj().ICE,
                                pp: 5,
                                x: 959.15,
                                y: 363.9,
                            },
                            skill4: {
                                attackType: 'special',
                                name: '霜之哀伤',
                                description: '对敌方造成一定烈焰伤害',
                                type: 'attack',
                                anType: 'attack2',
                                skillEffect: '',
                                effect: '',
                                power: 300,
                                attribute: AttributesUtils.getAttributeKeysObj().ICE,
                                pp: 5,
                                x: 1058.15,
                                y: 363.9,
                            }
                        },
                    },
                ]
            },
            /**
             * 技能面板
             */
            skill_panels: [],                               // 实例化技能对象数组
            // boss技能
            boss_skill: [],                                 // boss技能
            /**
             * 按钮的位置信息
             */
            buttons: [],                        // 按钮对象
            buttons_info: {
                props: {                        // 道具
                    x: 950,
                    y: 10,
                    d: 68                       // 大小
                },
                capture: {                      // 捕捉
                    x: 1071,
                    y: 10,
                    d: 68                       // 大小
                },
                battle: {                       // 战斗
                    x: 1005,
                    y: 57,
                    d: 78                       // 大小
                },
                yabi: {                         // 换宠
                    x: 950,
                    y: 111,
                    d: 68                       // 大小
                },
                escape: {                       // 逃跑
                    x: 1072,
                    y: 112,
                    d: 63                       // 大小
                }
            },
            commonBtns: {},
            // commonBtns_info: {
            //     cancel: {                        // 道具
            //         x: 0,
            //         y: 0
            //     },
            //     certain: {
            //         x: 0,
            //         y: 0
            //     }
            // },
            sunTimer: null,                            // 全局定时器
            game: null,                                // 游戏引擎对象
            fps: 24,
        }
        Object.assign(this, m)
    }

    // 创建自己的背包亚比
    setPetPkg() {
        let self = this
        // 背包信息
        let pet_info = self.pet_info
        let data = pet_info.data
        for (let [index, item] of data.entries()) {
            self.petPkg.push(self.setPets(index))
        }
    }

    // 创建自己的宠物
    // setPets(index, isInitPky = false) {
    //     let self = this
    //     let pet_info = self.pet_info
    //     let pet = pet_info.data[index]
    //     self.currentPetsIndex = index

    //     // 当前宠isPlayable为true，其他是false
    //     if (!isInitPky) {
    //         pet_info.data.forEach(item => {
    //             item.isPlayable = false
    //         });
    //         pet.isPlayable = true
    //         self.petPkg[index].isPlayable = true
    //     }

    //     // 组队模式
    //     // for (let pet of pet_info.data) {

    //     //     // 创建技能对象
    //     //     self.setSkillPanel(pet_info.data[0].skill_panel_info)
    //     //     /**
    //     //      * name: boss名称
    //     //      * type: boss类型
    //     //      * index: 第几只
    //     //      */
    //     //     let info = {
    //     //         x: pet_info.x,
    //     //         y: pet_info.y,
    //     //         name: pet.name,
    //     //         type: pet.type,
    //     //         index: 0
    //     //     }
    //     //     // 初始化宠物
    //     //     self.pets.push(Pet.new(info))
    //     // }

    //     // // 单人模式
    //     // // 创建技能对象
    //     // self.setSkillPanel(pet.skill_panel_info)

    //     // alert(pet.name)
    //     /**
    //      * name: boss名称
    //      * type: boss类型
    //      * index: 第几只
    //      */
    //     let info = {
    //         x: pet_info.x,
    //         y: pet_info.y,
    //         name: pet.name,
    //         type: pet.type,
    //         avatarHolder: pet.avatar.avatarHolder,
    //         attriType: pet.attriType,
    //         level: pet.level,
    //         isPlayable: pet.isPlayable,
    //         // attri: pet.attri,
    //         // skill: self.skill_panels,
    //         index: index
    //     }

    //     // 初始化首宠
    //     self.pets = [Pet.new(info)]

    //     self.pets[0].attri = Attri.new({
    //         pet: self.pets[0],
    //         ...pet.attri
    //     })

    //     // 如果是初始化背包数据
    //     if (isInitPky) {
    //         let obj = Pet.new(info)
    //         self.pets[0].attri = Attri.new({
    //             pet: self.pets[0],
    //             ...pet.attri
    //         })
    //         self.setSkillPanel(pet.skill_panel_info)
    //         obj.skill = self.skill_panels
    //         return obj
    //     }

    //     self.setSkillPanel(pet.skill_panel_info)

    //     self.pets[0].skill = self.skill_panels
    // }

    // 设置首宠
    setFirstPet(index) {
        let self = this
        self.pets[0] = self.petPkg[index]
        self.skill_panels = self.petPkg[index].skill
        self.setIsPlayable(index)
    }

    // 设置首宠的isPlayable为true
    setIsPlayable(index) {
        let self = this
        self.pet_info.data.forEach(item => {
            item.isPlayable = false
        });
        _main.pets[0].isPlayable = true
        self.petPkg[index].isPlayable = true
        self.currentPetsIndex = index
    }

    // 创建自己的宠物
    setPets(index) {
        let self = this
        let pet_info = self.pet_info
        let pet = pet_info.data[index]

        // 为动画对象准备
        self.currentPetsIndex = index

        // alert(index)
        /**
         * name: boss名称
         * type: boss类型
         * index: 第几只
         */
        let info = {
            x: pet_info.x,
            y: pet_info.y,
            name: pet.name,
            type: pet.type,
            avatarHolder: pet.avatar.avatarHolder,
            attriType: pet.attriType,
            level: pet.level,
            isPlayable: pet.isPlayable,
            // attri: pet.attri,
            // skill: self.skill_panels,
            index: index
        }

        let obj = Pet.new(info)
        obj.attri = Attri.new({
            pet: obj,
            ...pet.attri
        })
        // 初始属性值
        obj.originalAttri = Attri.new({
            pet: obj,
            ...pet.attri
        })

        self.setSkillPanel(obj, pet.skill_panel_info)

        return obj
    }

    // // 更换宠物
    // changeYabi(index) {
    //     // TODO 需要判断亚比是否存亡
    //     // let pet_info = window._main.pet_info
    //     // let pet = pet_info.data[index]
    //     // window._main.currentPetsIndex = index

    //     // 创建技能对象
    //     // window._main.setSkillPanel(pet.skill_panel_info)
    //     // let info = {
    //     //     x: pet_info.x,
    //     //     y: pet_info.y,
    //     //     type: pet.type,
    //     //     attriType: pet.attriType,
    //     //     index: index
    //     // }
    //     // // 初始化宠物
    //     // // window._main.pets[0] = Pet.new(info)
    //     // window._main.pets = [Pet.new(info)];
    //     let self = this
    //     self.setPets(index)
    //     // boss重新锁定攻击对象
    //     self.boss[0].currentAttackYabi = self.pets[0]
    // }

    // 创建BOSS对象
    setBoss(boss_info) {
        let self = this
        let info = self.boss_info
        let boss = info.data[0]

        for (let [index, boss] of boss_info.data.entries()) {
            /**
             * name: boss名称
             * type: boss类型
             */
            let info = {
                x: boss_info.x,
                y: boss_info.y,
                name: boss.name,
                type: boss.type,
                level: boss.level,
                attriType: boss.attriType,
                catchRate: boss.catchRate,
                isHasFightMovie: boss.isHasFightMovie,
                // attri: boss.attri,
                index: index
            }
            // 初始化宠物
            self.boss.push(Pet.new(info))

            self.boss[index].attri = Attri.new({
                pet: self.boss[index],
                ...boss.attri
            })

            // 初始属性值
            self.boss[index].originalAttri = Attri.new({
                pet: self.boss[index],
                ...boss.attri
            })
        }

        // 创建技能对象
        self.setBossSkill(boss.skill_panel_info)
    }

    // 创建公共按钮对象
    // setCommonBtns(commonBtns_info) {
    //     let self = this
    //     for (let key of Object.keys(commonBtns_info)) {
    //         let info = {
    //             type: key,
    //             status: 'up',
    //             x: commonBtns_info[key].x,
    //             y: commonBtns_info[key].y,
    //         }
    //         // 初始化按钮
    //         self.commonBtns[key] = ComfirmBtn.new(info)
    //     }
    // }

    // 创建按钮对象
    setButtons(buttons_info) {
        let self = this
        for (let key of Object.keys(buttons_info)) {
            let info = {
                type: key,
                status: 'up',
                x: buttons_info[key].x,
                y: buttons_info[key].y,
                d: buttons_info[key].d
            }
            // 初始化按钮
            self.buttons.push(Button.new(info))
        }
    }

    // 创建出战亚比技能面板对象
    setSkillPanel(pet, skill_panel_info) {
        let self = this
        self.skill_panels = []
        _main.status.pet = []
        for (let [index, skill] of Object.values(skill_panel_info).entries()) {
            let status
            if (skill.effect) {
                status = Status.new(skill.effect)
                _main.status.pet.push(status)
            }
            const info = {
                attackType: skill.attackType,
                name: skill.name,
                description: skill.description,
                type: skill.type,
                anType: skill.anType,
                skillEffect: skill.skillEffect,
                triggerPet: pet,
                debuff: status,
                x: skill.x,
                y: skill.y,
                power: skill.power,
                pp: skill.pp,
                attribute: skill.attribute,
                skillKey: 'skill' + ++index
            }
            self.skill_panels.push(Skill.new(info))
        }

        // 给亚比赋值技能表
        pet.skill = self.skill_panels
    }

    // 创建BOSS技能
    setBossSkill(skill_panel_info) {
        let self = this
        for (let [index, skill] of Object.values(skill_panel_info).entries()) {

            let status
            if (skill.effect) {
                status = Status.new(skill.effect)
                _main.status.boss.push(status)
            }
            const info = {
                attackType: skill.attackType,
                name: skill.name,
                description: skill.description,
                type: skill.type,
                anType: skill.anType,
                triggerPet: self.boss[0],
                skillEffect: skill.skillEffect,
                debuff: status,
                x: skill.x,
                y: skill.y,
                power: skill.power,
                pp: skill.pp,
                attribute: skill.attribute,
                skillKey: 'skill' + ++index
            }
            self.boss_skill.push(Skill.new(info))
        }
    }

    // TODO 判断玩家是否优先攻击，由速度值做比较
    // setPlayerTurn() {
    //     let self = this
    //     // 暂时设为真
    //     if (self.boss[0].attri.fastVal <= self.pets[self.currentPetsIndex].attri.fastVal) {
    //         self.isPlayerTurn = true
    //     } else {
    //         self.isPlayerTurn = false
    //     }
    // }

    // 创建初始信息包含角色
    setRoles(roles_info) {
        let self = this,
            type = roles_info.type
        // 根据坐标创建对应角色坐标数组
        for (let role of roles_info.position) {
            /**
             * 角色初始化信息
             * type: 角色类型
             * x: x 轴坐标
             * y: y 轴坐标
             * col: 列坐标
             * row: 行坐标
             */
            // 由角色坐标数组创建对应角色
            if (type === 'boss') {
                self.plants.push(Pet.new(info))
            }
        }
    }
    // 游戏启动程序
    start() {
        let self = this

        /**
         * 静态数据
         */
        // // 创建 loading 对象，绘制 loading 画面
        // self.loading = Animation.new({ type: 'loading' }, 'write', 55)

        // 初始化背包数据
        self.setPetPkg()
        // 创建首宠 实例对象
        // self.setPets(0)
        let index = 0
        // 创建首宠
        self.setFirstPet(index)

        // 设置首宠信息
        // self.pets = [self.petPkg[0]]
        // self.setSkillPanel(self.pet_info.data[0].skill_panel_info)

        // 创建 BOSS - 冰拳艾斯 实例对象
        self.setBoss(self.boss_info)
        // 比较速度，看下是否有优先权
        // self.setPlayerTurn()
        // 创建按钮对象
        self.setButtons(self.buttons_info)
        // 创建公共按钮对象
        // self.setCommonBtns(self.commonBtns_info)

        // // 创建 僵尸 实例对象数组，绘制僵尸
        // self.setRoles(self.boss_info)


        /**
         * 动态数据websocket
         */
        


        // 创建游戏引擎类
        self.game = Game.new()
    }
}
window._main = new Main()
window._main.start()