module green_energy::kiosk_integration;

use sui::kiosk::{Self, Kiosk, KioskOwnerCap};
use sui::transfer;
use sui::transfer_policy;
use sui::tx_context::{Self, TxContext};
use sui::object::{Self, ID};
use sui::coin::Coin;
use sui::sui::SUI;
use green_energy::energy::EnergyMeterNFT;

/// 將電表 NFT 放入 Kiosk 託管
/// 注意：Kiosk API 需要直接在 Transaction Block 中調用
/// 此函數簡化為展示用途，實際使用時應通過 Transaction Block 調用
public entry fun list_meter_in_kiosk(
    kiosk: &mut Kiosk,
    cap: &KioskOwnerCap,
    meter: EnergyMeterNFT,
    price: u64,
    _ctx: &mut TxContext,
) {
    // 先獲取 meter 的 ID
    let meter_id = sui::object::id(&meter);
    
    // 將 NFT 放入 Kiosk（直接傳遞對象）
    kiosk::place(kiosk, cap, meter);
    
    // 設置價格（需要明確類型）
    kiosk::list<EnergyMeterNFT>(kiosk, cap, meter_id, price);
}

// 注意：購買功能應直接在 Transaction Block 中使用 kiosk::purchase
// 因為 TransferRequest 必須在同一個 Transaction Block 中通過 resolve 處理
// 這裡不提供 entry 函數，實際使用時應在 Transaction Block 中：
// 1. let (item, transfer_request) = kiosk::purchase<EnergyMeterNFT>(kiosk, meter_id, payment);
// 2. transfer_policy::resolve(transfer_request, ctx);
// 3. transfer::public_transfer(item, buyer);

/// 從 Kiosk 移除電表 NFT
public entry fun delist_meter_from_kiosk(
    kiosk: &mut Kiosk,
    cap: &KioskOwnerCap,
    meter_id: ID,
    ctx: &mut TxContext,
) {
    // 下架（需要明確類型）
    kiosk::delist<EnergyMeterNFT>(kiosk, cap, meter_id);
    
    // 取回 NFT（需要明確類型）
    let item = kiosk::take<EnergyMeterNFT>(kiosk, cap, meter_id);
    
    // 轉移回擁有者（Kiosk Owner）
    transfer::public_transfer(item, tx_context::sender(ctx));
}

