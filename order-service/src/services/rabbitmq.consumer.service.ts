import {lifeCycleObserver, LifeCycleObserver} from '@loopback/core';
import * as amqp from 'amqplib';

const QUEUE = 'inventory-delete-notifications';
const RABBITMQ_URL = process.env.RABBITMQ_URL ?? 'amqp://localhost';

@lifeCycleObserver('consumer')
export class RabbitMQConsumerService implements LifeCycleObserver {
  constructor() {}

  async start(): Promise<void> {
    await this.listenToQueue();
  }

  async listenToQueue(): Promise<void> {
    try {
      // Connexion à RabbitMQ
      const connection = await amqp.connect(RABBITMQ_URL);
      const channel = await connection.createChannel();

      // Déclarer la file d'attente
      await channel.assertQueue(QUEUE, {durable: false});
      console.log('En attente de notifications de suppression...');

      // Écouter les messages
      channel.consume(QUEUE, msg => {
        if (msg) {
          const content = JSON.parse(msg.content.toString());
          console.log('Notification reçue :', content);

          // Traiter la suppression
          this.handleInventoryDelete(content.inventoryId);

          channel.ack(msg); // Confirmer la réception du message
        }
      });
    } catch (error) {
      console.error('Erreur :', error);
    }
  }

  private handleInventoryDelete(inventoryId: string): void {
    // Logique pour gérer la suppression dans Order
    console.log(`L'élément avec l'ID ${inventoryId} a été supprimé dans Inventory.`);
    // Exemple : mettre à jour les commandes liées à cet inventaire
  }

  async stop(): Promise<void> {
    // Nettoyage optionnel
  }
}
