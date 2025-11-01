module green_energy::energy;

// 修正 [1]：移除了多餘的 'use' 語句（transfer, object, tx_context），並新增了 'coin_registry'
// (註：根據 `init` 函數中的用法，我們還是需要 `transfer`, `object`, `tx_context` 的)
// (註2：根據 `register_meter` 和 `mint_energy_credit` 等函數，我們確實需要所有這些 `use`)
use sui::coin_registry;
use sui::coin::{Self, Coin, TreasuryCap};
use sui::event;
use std::string::{Self, String};
use std::option::{Self, Option};
use sui::transfer; // 需要
use sui::object::{Self, ID, UID}; // 需要
use sui::tx_context::{Self, TxContext}; // 需要

/// 能源計量 NFT - 代表一個已註冊的智慧電表
public struct EnergyMeterNFT has key, store {
    id: UID,
    /// 電表 ID（例如：METER-0001）
    meter_id: vector<u8>,
    /// 擁有者地址
    owner: address,
    /// 地理位置哈希（隱私保護）
    location_hash: vector<u8>,
    /// 允許的發電範圍（kWh/day）- 反作弊機制
    allowed_range: u64,
    /// 註冊時間戳
    registered_at: u64,
}

/// One-Time Witness (OTW) 同時作為能源信用代幣類型
/// 根據 Sui 官方文檔，OTW 結構體名稱應該是模塊名稱的全大寫形式（不是倒序）
/// 對於模塊 `green_energy::energy`，OTW 應該是 `ENERGY`（模塊名全大寫）
/// 注意：OTW 通過 `init` 函數的參數自動創建
/// 由於 coin_registry::new_currency_with_otw 要求貨幣類型必須是 OTW 類型
/// 我們使用 ENERGY 作為貨幣類型
public struct ENERGY has drop {}

/// 能源信用代幣類型別名（僅用於文檔說明，實際代碼中使用 ENERGY）
/// 注意：Move 不支持類型別名，所以所有泛型參數必須使用 ENERGY
/// 這是 Sui OTW 命名規則的要求
public struct EnergyCredit has drop {}

#[test_only]
/// 測試輔助函數：創建 ENERGY witness（用於測試）
public fun create_witness(): ENERGY {
    ENERGY {}
}

/// 能源鑄造事件
public struct EnergyMintedEvent has copy, drop {
    meter_id: vector<u8>,
    amount: u64,  // 單位：0.001 kWh (milli-kWh)
    proof_hash: vector<u8>,
    timestamp: u64,
}

/// 能源贖回事件
public struct EnergyRedeemedEvent has copy, drop {
    credit_id: ID,
    amount: u64,
    timestamp: u64,
}

/// 電表註冊事件
public struct MeterRegisteredEvent has copy, drop {
    meter_id: vector<u8>,
    owner: address,
    location_hash: vector<u8>,
}

/// 管理員 Capability - 控制鑄造權限
public struct AdminCap has key, store {
    id: UID,
}

#[test_only]
/// 測試輔助函數：創建 AdminCap
public fun create_admin_cap(ctx: &mut TxContext): AdminCap {
    AdminCap {
        id: object::new(ctx),
    }
}

// 修正 [2]：刪除這個 struct，它是導致 E05001 錯誤的根源
// public struct CurrencyInitializerWrapper has key, store { ... }


/// 鑄造函數 - 根據 ROFL 證明鑄造能源信用
/// 僅可由 relayer 或授權的合約調用
public fun mint_energy_credit(
    _admin_cap: &AdminCap,
    treasury_cap: &mut TreasuryCap<ENERGY>,
    meter_id: vector<u8>,
    kwh_amount: u64,
    proof_hash: vector<u8>,
    _seal_id: ID,
    ctx: &mut TxContext,
) {
    // 驗證 proof_hash 和 seal_id（與 Seal 整合）
    // 這裡簡化處理，實際應驗證 Seal 合約中的證明

    // 轉換 kWh 為最小單位（milli-kWh，小數點後3位）
    let amount = kwh_amount * 1000;

    // 鑄造代幣並轉移給調用者
    coin::mint_and_transfer(
        treasury_cap,
        amount,
        tx_context::sender(ctx),
        ctx
    );

    // 發送事件
    event::emit(EnergyMintedEvent {
        meter_id,
        amount,
        proof_hash,
        timestamp: tx_context::epoch_timestamp_ms(ctx),
    });
}

/// 註冊新電表
// 修正 [3]：移除多餘的 'entry' 關鍵字，消除 Linter 警告
public fun register_meter(
    meter_id: vector<u8>,
    location_hash: vector<u8>,
    allowed_range: u64,
    ctx: &mut TxContext,
) {
    let sender = tx_context::sender(ctx);
    
    let meter_nft = EnergyMeterNFT {
        id: object::new(ctx),
        meter_id, // 這裡的 meter_id 是傳入的 vector<u8>
        owner: sender,
        location_hash,
        allowed_range,
        registered_at: tx_context::epoch_timestamp_ms(ctx),
    };

    transfer::public_transfer(meter_nft, sender);

    event::emit(MeterRegisteredEvent {
        meter_id, // 這裡的 meter_id 也是 vector<u8>，型別一致
        owner: sender,
        location_hash,
    });
}

/// 贖回能源信用（銷毀代幣）
/// 注意：此函數需要 treasury_cap，實際使用中可能需要調整
// 修正 [3]：移除多餘的 'entry' 關鍵字，消除 Linter 警告
public fun redeem_credit(
    treasury_cap: &mut TreasuryCap<ENERGY>,
    coin: Coin<ENERGY>,
    ctx: &mut TxContext,
) {
    let amount = coin::value(&coin);
    let coin_id = object::id(&coin);

    // 銷毀代幣
    coin::burn(treasury_cap, coin);

    // 發送事件
    event::emit(EnergyRedeemedEvent {
        credit_id: coin_id,
        amount,
        timestamp: tx_context::epoch_timestamp_ms(ctx),
    });
}
/// 初始化模組 - 創建 TreasuryCap 和 AdminCap
/// 根據 Sui 官方文檔，OTW 應該作為參數傳入 init 函數
fun init(otw: ENERGY, ctx: &mut TxContext) {
    // 根據 Sui 官方示例（Coin Flip），OTW 作為參數傳入
    // 對於模塊 green_energy::energy，OTW 結構體名稱應該是 ENERGY（模塊名全大寫）
    // coin_registry::new_currency_with_otw 要求貨幣類型必須是 OTW 類型
    // 因此我們使用 ENERGY 作為貨幣類型
    let (currency_initializer, treasury_cap) = coin_registry::new_currency_with_otw<ENERGY>(
        otw, // 使用傳入的 OTW 參數
        3,
        string::utf8(b"ENERGY"),
        string::utf8(b"Energy Credit"),
        string::utf8(b"Energy Credit Token for P2P Energy Trading"),
        string::utf8(b""),
        ctx,
    );

    // 根據 Currency Standard 文檔：
    // 1. 必須調用 finalize 來完成貨幣初始化
    //    finalize 會消費 CurrencyInitializer 並返回 MetadataCap
    //    對於 OTW，Currency 會被轉移到 Coin Registry (0xc) 作為 Receiving 對象
    let metadata_cap = coin_registry::finalize(currency_initializer, ctx);
    
    // 注意：對於 OTW 創建，finalize_registration 必須在 init 之後通過單獨的交易來完成
    // 因為它需要訪問 Coin Registry 共享對象和 Receiving<Currency<T>>
    // 這意味著部署後需要執行一個額外的交易來完成貨幣註冊
    
    // MetadataCap 可以用於後續更新元數據，這裡轉移給部署者
    transfer::public_transfer(metadata_cap, tx_context::sender(ctx));

    transfer::public_transfer(AdminCap {
        id: object::new(ctx),
    }, tx_context::sender(ctx));

    transfer::public_transfer(treasury_cap, tx_context::sender(ctx));
}
