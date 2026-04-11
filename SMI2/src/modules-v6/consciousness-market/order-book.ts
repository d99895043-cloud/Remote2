/**
 * OrderBook - Carnet d'ordres du Marché de la Conscience
 * Gère les transactions de concepts et d'idées
 */

import { Concept, Order, Trade } from '../../types/global';

export interface MarketDepth {
  bids: Order[];
  asks: Order[];
}

export class OrderBook {
  private orders: Map<string, Order[]> = new Map();
  private trades: Trade[] = [];

  addOrder(order: Order): void {
    const key = order.conceptId;
    if (!this.orders.has(key)) {
      this.orders.set(key, []);
    }
    this.orders.get(key)!.push(order);
    console.log(`[OrderBook] Ordre ajouté: ${order.type} ${order.quantity} @ ${order.price}`);
  }

  matchOrders(conceptId: string): Trade[] {
    const conceptOrders = this.orders.get(conceptId) || [];
    const buys = conceptOrders.filter(o => o.type === 'buy').sort((a, b) => b.price - a.price);
    const sells = conceptOrders.filter(o => o.type === 'sell').sort((a, b) => a.price - b.price);
    
    const trades: Trade[] = [];
    
    for (const buy of buys) {
      for (const sell of sells) {
        if (buy.price >= sell.price && buy.remainingQty > 0 && sell.remainingQty > 0) {
          const qty = Math.min(buy.remainingQty, sell.remainingQty);
          const price = (buy.price + sell.price) / 2;
          
          trades.push({
            id: crypto.randomUUID(),
            conceptId,
            buyerId: buy.userId,
            sellerId: sell.userId,
            quantity: qty,
            price,
            timestamp: Date.now()
          });
          
          buy.remainingQty -= qty;
          sell.remainingQty -= qty;
        }
      }
    }
    
    this.trades.push(...trades);
    return trades;
  }

  getMarketDepth(conceptId: string): MarketDepth {
    const conceptOrders = this.orders.get(conceptId) || [];
    return {
      bids: conceptOrders.filter(o => o.type === 'buy'),
      asks: conceptOrders.filter(o => o.type === 'sell')
    };
  }
}
